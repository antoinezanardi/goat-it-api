# Operations

The operational contract for health checking, deployment runtime, release and rollback, container shutdown, error tracking, failure modes and uptime monitoring.

## Table of Contents

- [Audience](#audience)
- [Related guides](#related-guides)
- [Health endpoint](#health-endpoint)
- [Response headers and caching](#response-headers-and-caching)
- [Rate limiting](#rate-limiting)
- [Proxy trust and client identity](#proxy-trust-and-client-identity)
- [Container health check](#container-health-check)
- [Graceful shutdown](#graceful-shutdown)
- [Request, response and database time bounds](#request-response-and-database-time-bounds)
- [Database index builds](#database-index-builds)
- [Database migrations at deploy](#database-migrations-at-deploy)
- [Deployment runtime](#deployment-runtime)
- [Post-deploy smoke verification](#post-deploy-smoke-verification)
- [Release and rollback](#release-and-rollback)
- [External uptime monitoring](#external-uptime-monitoring)
- [Error tracking](#error-tracking)
- [Failure-mode and detection matrix](#failure-mode-and-detection-matrix)
- [Service level objectives](#service-level-objectives)
- [Out of scope](#out-of-scope)
- [GOAT audit decisions](#goat-audit-decisions)

## Audience

Maintainers and on-call operators.

## Related guides

- [architecture.md](architecture.md) — placement and layer rules.
- [ci-cd.md](ci-cd.md) — CI jobs, environments and repository variables.
- [security.md](security.md) — application controls and headers.
- [data-model.md](data-model.md) — MongoDB topology and bounds.
- [migrations.md](migrations.md) — versioned migrations, release path and backup/rollback.
- [privacy.md](privacy.md) — external processors and retention.

The host runtime, secret storage and the full deployment runbook are owned by the private `goat-it-infra` repository (maintainer access only).

## Health endpoint

`GET /health` and `HEAD /health` are public, unauthenticated, and answer at the application root. There is no `/healthz` or `/readyz` split: `/health` is the single **readiness** endpoint. The root `GET /` remains the lightweight application-metadata endpoint.

| Endpoint       | Meaning                                                                                                       | Success                                  | Failure                    |
|----------------|---------------------------------------------------------------------------------------------------------------|------------------------------------------|----------------------------|
| `GET /health`  | Readiness: the process answers **and** its MongoDB connection is reachable; the Swagger documentation endpoint is also checked when `SWAGGER_ENABLED=true`. | `200` with the `AppHealthDto` body.       | `503` with a generic error. |
| `HEAD /health` | Same readiness check as `GET`, without a response body.                                                        | `200`, same headers as `GET`, no body.    | `503`, same headers as `GET`, no body. |

- Fastify 5 exposes HEAD routes for GET handlers by default (`exposeHeadRoutes: true`), and NestJS runs the same handler. `HEAD /health` therefore performs the same checks and returns the same status and application headers as `GET`, with no body.
- Both responses send `Cache-Control: no-store` and `Vary: Accept-Language` (the response policy is described in [Security](security.md#response-caching)). Clients, browsers, load balancers and intermediaries must not cache them.
- The endpoint is not protected by an API key. Do not put sensitive operational data in its response.
- `GET /`, `GET /health` and `HEAD /health` skip both global rate-limit tiers (`@SkipThrottle` in `src/app/controllers/app.controller.ts` and `src/infrastructure/api/health/controllers/health.controller.ts`), so a monitoring loop never consumes a client budget and a throttled client can still observe readiness.

### What is checked

| Check                   | Mechanism                                                                                                                        | Meaning                                                                                                                |
|-------------------------|----------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------|
| MongoDB                 | Terminus `MongooseHealthIndicator.pingCheck("mongoose")`                                                                         | The application can reach the database configured through `MONGODB_HOST`, `MONGODB_PORT` and `MONGODB_DATABASE`.       |
| Swagger documentation   | Terminus `FetchHealthIndicator.pingCheck("goat-it-docs", <local docs URL>).withTimeout(1000)`                                    | When `SWAGGER_ENABLED=true`, the same process serves the Swagger module at `/docs`; the probe is omitted when the flag is false. This is a same-process HTTP call, not an external dependency.   |

The MongoDB probe, and the documentation probe when enabled, are bounded so a stalled dependency cannot hang the readiness call: Terminus bounds the MongoDB ping to a default 1000 ms timeout, and the documentation probe applies `withTimeout(DOCS_ENDPOINT_HEALTH_CHECK_TIMEOUT_MS)` to its `FetchHealthIndicator` attempt, which aborts the in-flight native `fetch` after 1000 ms (`file:src/infrastructure/api/health/constants/health.constants.ts`). A `/docs` handler that stalls or drip-feeds its body therefore becomes a `503` after about one second instead of blocking `/health`.

Not checked: disk, memory, CPU, queues, external services, authentication configuration, migrations and data integrity. Add a check only when it represents a real dependency the process cannot serve without.

### Status contract

- `200`: the aggregated status is `ok` or `degraded`. The body is the `AppHealthDto` shape with per-component details; `goat-it-docs` is present only when `SWAGGER_ENABLED=true`.
- `503`: the aggregated status is `error` or `shutting_down`. The body is generic and never contains MongoDB or documentation error text, URLs, stack traces, connection strings or component details:

  ```json
  {
    "statusCode": 503,
    "message": "Application is not ready yet",
    "error": "Service Unavailable"
  }
  ```

  Terminus logs the detailed cause server-side before the sanitized response is sent.
- `HEAD` answers the same status as `GET` and suppresses the body.

## Response headers and caching

Every application response carries the security-header matrix and `Cache-Control: no-store` with `Vary: Accept-Language`; values and rationale live in [Security](security.md#http-security-headers). In front of the API:

- a reverse proxy, a CDN or a corporate intermediary must forward these headers and must not cache an API response; do not enable a caching layer until a caching design lands;
- the only cacheable responses are the game assets under `/public/`, which keep `Cache-Control: public, max-age=0`, `ETag` and `Last-Modified` so a client revalidates instead of re-downloading; do not expect a positive `max-age` or `immutable` there;
- a missing asset (`/public/unknown`), a Swagger asset under `/docs/**` (when Swagger is enabled) and every error answer `no-store`;
- a low-level `400`/`408`/`431` is written before the application hooks; the Fastify client-error handler applies the same baseline security and cache headers to it. A router-level `400`/`414` is answered through `frameworkErrors`, which also applies the baseline headers and the cache policy. The request-identifier header remains application-managed only: those transport paths may lack `X-Request-Id` — never verify the ID contract through them.

A deployed `GET /health` answer carries `strict-transport-security: max-age=31536000`, `cache-control: no-store` and `vary: Accept-Language`; a game asset under `/public/` instead carries `cache-control: public, max-age=0` with `etag` and `last-modified`. Those header values are present on transport-level error responses too; only the `X-Request-Id` contract stays application-managed.

## Rate limiting

The global Nest throttler guard limits every business route with two API-wide, per-client budgets (`src/infrastructure/api/server/throttler/throttler.module.ts`; behaviour and contract in [Security](security.md#rate-limiting) and [API contract](api-contract.md#rate-limiting)):

| Tier | Environment keys | Default window | Default budget |
|---|---|---:|---:|
| `default` (burst) | `THROTTLER_DEFAULT_TTL_SECONDS`, `THROTTLER_DEFAULT_LIMIT` | 1 s | 20 requests |
| `sustained` | `THROTTLER_SUSTAINED_TTL_SECONDS`, `THROTTLER_SUSTAINED_LIMIT` | 60 s | 300 requests |

- The four values are validated as positive integers at boot and are deployment-owned: tune them per environment instead of redeploying code, and keep the burst window shorter than the sustained window.
- Counters live **in process memory**: a restart or redeploy resets every counter, and each instance counts independently. This matches the confirmed single-instance deployment; a second replica needs a shared counter store before the limits can be trusted as a global quota.
- The quota is per resolved client IP, not per API key: clients behind one NAT or one reverse proxy share it, and unauthenticated traffic consumes it before authentication. Behind the production Nginx the operator sets `TRUST_PROXY` to the exact proxy peer (see [Proxy trust and client identity](#proxy-trust-and-client-identity)); without it every proxied client shares the peer's bucket. Probes are exempt.
- A blocking window equals the tier window: the request that exceeds a budget blocks its client for one full window counted from that request, and the client is then admitted again with a fresh counter for that tier.
- A blocked request emits the structured `request.throttled` event with the route pattern and retry delay; it carries no IP, key, tracker or counter. No metric is exposed. Use the 429 rate observed at the reverse proxy or in the log stream to tune the values.

## Proxy trust and client identity

The limiter keys on Fastify's resolved client address, so any reverse proxy in front of the API changes what that address means. The application ships proxy trust **off**; the trust boundary is deployment-owned.

| Setting | Value | Owner |
|---|---|---|
| `TRUST_PROXY` | the single IPv4/IPv6 address or CIDR block of the Nginx-to-API peer; empty disables trust | remote environment of the deployment |
| Published API port | bound to IPv4 loopback only, for example `127.0.0.1:<port>:<port>` | Compose stack, outside this repository |
| Nginx upstream | explicit `127.0.0.1:<published port>` | Nginx server block, outside this repository |
| `X-Forwarded-For` | overwritten with `$remote_addr`, never `$proxy_add_x_forwarded_for` | Nginx server block, outside this repository |

- The schema accepts exactly one address or CIDR block; comma-separated lists, `true`/`false`, hop counts and malformed values abort startup (`file:src/infrastructure/api/config/schemas/env.schema.ts`). Configure the **observed** peer, never the shared Docker subnet: a trusted subnet lets any container on it choose its own bucket.
- Overwriting `X-Forwarded-For` discards a client-supplied prefix before Fastify reads the chain. `X-Forwarded-Proto` keeps describing the TLS-facing scheme; no application code consumes `request.protocol` today.
- The peer address changes when the external Docker network is recreated. Re-observe it and update the remote variable before blaming the limiter for merged buckets.
- The internal web services use Docker service-name networking and therefore share one bucket per container IP. Measure their aggregate request rate and set a deliberate budget: raising the global limits also raises the external-client ceiling.
Bucket separation is asserted by the `@rate-limit-429` acceptance scenario, which forwards two distinct client addresses through the trusted loopback peer. The published port must stay bound to loopback, so it must not answer from a remote host.

## Container health check

The production stage of the `Dockerfile` probes the process-liveness endpoint with a real GET every 30 seconds, with a 5-second timeout, 3 retries and a 10-second start period:

```text
GET http://127.0.0.1:${SERVER_PORT}/
```

The probe targets the IPv4 loopback because the server binds `0.0.0.0`; Alpine resolves `localhost` to `::1` first, which the IPv4 listener does not accept.

This is intentionally **liveness**, not readiness: the container becomes unhealthy only when the Node process stops answering. A MongoDB outage, or a Swagger outage when the documentation probe is enabled, does not mark the container unhealthy and does not trigger a restart on platforms that restart unhealthy containers. `/health` remains the readiness probe for load balancers, orchestrators and external monitors.

If dependency-based restarts are preferred over keeping a healthy process alive during a database outage, point `HEALTHCHECK` at `/health` and accept that MongoDB downtime restarts the API. Never point a container liveness probe at `/health` while relying on that endpoint for readiness monitoring.

## Graceful shutdown

`src/infrastructure/api/server/server.ts` calls `app.enableShutdownHooks()`. On `SIGTERM`/`SIGINT`, Nest runs application-shutdown hooks; `@nestjs/mongoose` closes the MongoDB connection as part of that lifecycle.

Docker sends `SIGTERM` and waits for the container to exit before sending `SIGKILL`. The Linux default stop grace period is 10 seconds. The deployment sets `stop_grace_period: 30s` for the API in the private `goat-it-infra` Compose stack; `HEALTHCHECK` and `STOPSIGNAL` do not configure the stop grace period.

The production image carries its own init: `ENTRYPOINT [ "/sbin/tini", "--" ]` makes `tini` PID 1 and runs `node` as its child, so `SIGTERM` is forwarded to Node and any process re-parented to PID 1 (healthcheck probes, `docker exec` shells, a future child process) is reaped instead of accumulating as a zombie. Do **not** add `docker run --init` or `init: true` in front of this image: Docker's `docker-init` is itself tini, so both together nest two inits and make the inner one log a reaper warning on every start. `STOPSIGNAL` is the Docker default `SIGTERM`, declared explicitly in the `Dockerfile`. The image pins `tini` to the Alpine package version (`tini=0.19.0-r3`); Renovate keeps that pin current.

## Request, response and database time bounds

The HTTP server and the database connection carry explicit bounds. Every value is fixed in code — there is no environment variable for it.

| Bound | Value | Source | Failure behaviour |
|---|---:|---|---|
| Request body size (`bodyLimit`) | 512 KiB (524,288 bytes) | `file:src/infrastructure/api/server/fastify/constants/fastify.constants.ts` | `413` `{ "statusCode": 413, "message": "Request body is too large", "error": "Payload Too Large" }` before the payload is buffered |
| Request receipt (`requestTimeout`, both Fastify and Node) | 30 s | same | the custom `clientErrorHandler` writes a `408` `{ "statusCode": 408, "message": "Client Timeout", "error": "Request Timeout" }` over the raw socket with the baseline security and cache headers, before Nest's filter runs |
| Header receipt (`headersTimeout`) | 30 s | same | same `408` |
| Connection expiry check (`connectionsCheckingInterval`) | 5 s | same | Node re-evaluates incomplete requests every 5 s, so the effective receive deadline is about 30–35 s |
| Response deadline (root `onRequest` timer) | 15 s | `file:src/infrastructure/api/server/fastify/helpers/response-deadline/response-deadline.helpers.ts` | `503` `{ "statusCode": 503, "message": "Request timed out", "error": "Service Unavailable" }`; the response is bounded for every route, including body-bearing writes. In-flight database work is not cancelled. |
| MongoDB established-socket inactivity (`socketTimeoutMS`) | 10 s | `file:src/infrastructure/database/constants/database.constants.ts` | The driver raises `MongoNetworkTimeoutError`. The client gets the sanitized `500` when the error reaches the handler; retryable operations retry once with a fresh 10 s inactivity timer, so a GET can outlast the 15 s response deadline and answer `503` first. |
| MongoDB model-operation buffering (`bufferCommands`) | disabled | `file:src/infrastructure/database/providers/database.service.ts` | A query or write issued while MongoDB is unavailable fails within the 5-second `serverSelectionTimeoutMS` with the sanitized `500` when the driver cannot select a server, instead of waiting up to the Mongoose default buffering window. An operation sent on a socket the driver still considers usable waits up to `socketTimeoutMS`, and a retryable read may start another server-selection window; `/health` answers `503` in about one second. |

- The `400`/`408`/`431` raw client errors come from Fastify's connection handler, so they have no application log context and no `X-Request-Id`; they do carry the baseline security headers and the cache policy through the custom `clientErrorHandler`. A router-level `400`/`414` answer goes through `frameworkErrors` with the same header policy, but also lacks `X-Request-Id`.
- The 15-second response deadline answers a sanitized 503 but does not guarantee cancellation of the underlying work; the handler and its database operation may still complete after the client already received the 503.
- The 10-second `socketTimeoutMS` is an inactivity bound on an established socket, not a total query deadline: a command with ongoing socket activity can outlast it.
- Model-operation buffering is disabled (`bufferCommands: false` in `src/infrastructure/database/providers/database.service.ts`). During a MongoDB outage a business query or write fails within the 5-second `serverSelectionTimeoutMS` with the sanitized `500` when the driver cannot select a server, instead of waiting up to the Mongoose default buffering window; an operation sent on a socket the driver still considers usable waits up to `socketTimeoutMS`, and a retryable read may start another server-selection window. The same process still answers `/health` with `503` in about one second, and the container health check stays green because it probes liveness (`GET /`) rather than readiness. A write that fails before dispatch, such as a server-selection timeout, was not applied. A write that fails after dispatch, such as a socket timeout or a network error, may have been applied without an acknowledgement, so its outcome is unknown and must be reconciled before resending; on this single-node deployment the driver does not retry writes automatically.
- The response deadline is pinned by a real-HTTP integration test that completes a POST body before delaying the handler; the acceptance harness has no deterministic stall fixture, so the configured values and response mapping are covered by unit and integration specs.

## Database index builds

Both context schemas enable `autoIndex` through `DEFAULT_MONGOOSE_SCHEMA_OPTIONS` (`src/shared/infrastructure/persistence/mongoose/constants/mongoose.constants.ts`), so Mongoose builds any missing index when the application starts. Versioned migrations own data backfills, index drops/renames and large builds that must not run at startup; the procedure is in [migrations.md](migrations.md).

- An ordinary index ships in the schema and is built at startup. A migration that creates an index uses the exact schema key and name.
- A large build can consume database resources and delay the first fully indexed queries; schedule it with the release window and watch the deployment.
- A failed build does not crash the process: Mongoose reports it as an `index` event on the model and the app keeps serving without that index, so the `getIndexes()` check below is mandatory after any deploy that changes an index, not optional.
- Mongoose never drops an index. A superseded index is dropped by a versioned migration or a documented manual step.
- Confirm the result with `db.questions.getIndexes()` / `db.question_themes.getIndexes()`; the expected declarations are recorded in [data-model.md](data-model.md#indexes) and [performance.md](performance.md#indexing-policy-and-current-indexes).

## Database migrations at deploy

The API image contains `migrate-mongo`, `configs/migrations/migrate-mongo.config.mjs` and `migrations/`. The host runtime and Compose stacks are owned by the private `goat-it-infra` repository; its deploy scripts apply pending migrations as a one-shot step before the API is recreated ([infra #13](https://github.com/antoinezanardi/goat-it-infra/issues/13)).

- The step runs `scripts/backup-mongodb.sh <environment>` first; a failed backup stops the deploy.
- It runs `migrate-mongo status` (the read-only preview) then `migrate-mongo up` in a one-off container built from the target API image, on the same Compose network, with the `api` service environment.
- The API container is recreated only after the migration exits 0. A failed migration leaves the previous API running.
- Staging runs the same image and step against the preproduction database first; a broken migration fails preproduction before production.
- When a migration was applied, the automatic rollback is skipped on purpose: the old image may not understand the new schema. Forward-fix or restore the verified backup; the procedure is in [migrations.md](migrations.md#failure-and-rollback). Without pending migrations, the infra pipeline redeploys the previously running image automatically.

## Deployment runtime

The host runtime is owned by the private `goat-it-infra` repository (maintainer access only). This public guide documents the contract the API depends on; the private repository holds the Compose files, host environment files, deploy scripts and full runbook.

- Production and preproduction each run the API, MongoDB, the web-admin and the web-game in separate Compose stacks.
- The API image is `antoinezanardi/goat-it-api:<tag>`: production deploys a release tag and `latest`, preproduction deploys `develop`.
- Every service uses `restart: unless-stopped`, so Docker starts the stacks after a host reboot. The API allows 30 seconds to stop; `HEALTHCHECK` and `STOPSIGNAL` do not configure that period.
- Secrets are injected at deploy time from host environment files and are never baked into the image or stored in this repository.
- MongoDB is a single node with no published port, reachable only on the Compose network; [data-model.md § Connection and bootstrap](data-model.md#connection-and-bootstrap) records the failover posture.
- The private repository also owns MongoDB backups and restores and the deploy history.
- The application workflows reach this runtime only through the private repository's deployment broker ([ci-cd.md § Central deployment broker](ci-cd.md#central-deployment-broker)); this repository holds no VPS SSH key, and every deploy records its image tag in the infra deploy history.

The legacy hand-managed stack is being retired. Do not add new secrets or configuration to it; the private repository is the target runtime.

## Post-deploy smoke verification

The staging and production workflows run the `health-check` composite action as a separate step after waiting for the infra deployment broker to report success. The action executes `scripts/deploy/post-deploy-health-check.sh` against the `PREPRODUCTION_API_URL` or `PRODUCTION_API_URL` variable, read from the matching `Docker Image Staging` / `Docker Image Production` GitHub environment when it is defined there:

- 5 attempts, 5 seconds apart, with a 3-second request timeout each;
- only HTTP `200` passes; every other status, timeout or connection error keeps retrying;
- after the last failed attempt the step exits non-zero and fails the deployment job.

The probe targets the root liveness URL (`GET /`). It proves that the deployed process answers. It does **not** prove MongoDB readiness (use `/health` for that), does not verify a build SHA and does not roll back automatically; the manual procedure is in [Release and rollback](#release-and-rollback). The API URL variables must be set to the public base URL of each environment. When `SWAGGER_ENABLED` is unset (the deployment default), verify manually or externally that `GET /docs` and `GET /docs-json` answer `404` and that `GET /health` answers `200` with only the `mongoose` detail. A deployment that deliberately enables Swagger logs the public-exposure warning at boot (`src/infrastructure/api/server/server.ts`); keep the flag unset unless that exposure is intended. If the broker run fails, the watching application job fails before this probe, and the previous API keeps running unless the broker already recreated it; the host deployment and rollback are owned by the private `goat-it-infra` repository.

## Release and rollback

The release workflow publishes the API image; the host deployment and rollback are owned by the private `goat-it-infra` repository. Prefer a release tag over the mutable `latest` or `develop` tag: a rollback to a mutable tag cannot restore what ran before.

### Release path

1. Merge the release pull request; semantic-release creates the Git tag and GitHub release.
2. The production workflow publishes `antoinezanardi/goat-it-api:<release-tag>` and `:latest`; the staging workflow publishes `:develop`.
3. The workflow dispatches the infra deployment broker for the API with that tag. The broker runs the verified backup and one-shot migration, recreates the API, waits for the service health check, records the deployed tag in the infra deploy history, and the application job mirrors the broker result before probing liveness `GET /`. If the post-deploy gate fails, the broker redeploys the previously running image pinned to its registry digest, re-asserts `/health`, and still reports the run as failed.
4. Verify `GET /` (liveness), `GET /health` (readiness and MongoDB), the root metadata version and the deploy-history entry recorded by the private runbook (maintainer-visible).

If the broker run cannot be found after the retry window, the dispatch was still accepted and the deployment outcome is unknown, so inspect the broker run before retrying or rolling back.

### Automatic rollback

The private pipeline captures the running API image before the pull and, when the post-deploy gate fails, redeploys that image for the API only, pinned to `<tag>@sha256:<manifest>`. It then asserts `/health` again and records the failed and recovered tag/digest in the infra deploy history; the broker run stays red even when the recovery succeeds.

When the deploy applied a migration (`migrate-mongo status` reported `PENDING` files), the automatic rollback is skipped on purpose: the old image may not understand the new schema. The infra audit records `rollback skipped reason=migrations-applied applied=N`; fix forward or decide manually. The manual procedure below remains the fallback when the rollback is skipped or fails.

### Deployment records and production incidents

The application workflow mirrors every deploy into GitHub Deployment records on `Live Staging` (preproduction) and `Live Production` (production), pointing at the public API URL, and appends a `Deploy summary` table to the application run summary with the resolved deploy, health, rollback and broker links. The start record ID travels through the action output, with `GITHUB_ENV` as fallback and a correlation-ID recovery before any replacement record, so the original start record receives the final status. The finish step marks the deploy `success` only when the broker summary reports success and the post-deploy health step passed, and `failure` otherwise. A successful automatic rollback closes the attempted deployment as `failure`, with a compact rollback status, and records the recovered tag as a new `success` deployment with the recovered digest; the full failed ref and digest and the recovered tag and digest live in the release comment and the incident. Visibility is best effort and never changes the deploy outcome: a failed summary download or reporting call is a workflow warning. When the broker summary artifact is missing or invalid, the deployment result falls back to the broker and app health-step outcomes, while the `/health` value in the comment and incident is `unknown` (the app health step proves liveness only) and the digest and audit line are unknown.

On production, the release pull request keeps one deployment comment (marker `<!-- goat-it-shepherd:deployment -->`) with the requested and deployed tag, digest, `/health`, migrations, result, broker run link, last audit line and incident link. A failure or a rollback also opens or updates one issue titled `Production deploy incident — api` (marker `<!-- goat-it-shepherd:incident service=api environment=production -->`) carrying the failed tag, failed ref and digest, recovered tag and digest, health, broker run, audit line and release pull request link. The failed digest is the summary `digest` when present, otherwise the digest suffix of `rollback.failed_ref`. The issue receives the `incident` label only when it is created, if the label exists; later updates leave its labels unchanged, and an issue created without a label stays unlabelled. It is never closed automatically: close it manually after the incident is resolved and the recovered deployment is verified. Staging never comments on a pull request or opens an incident.

### Manual rollback

Use this procedure when the automatic rollback is skipped (a migration was applied) or fails. Redeploy the previous release tag through the private `goat-it-infra` runbook or by dispatching its deployment broker with `environment: production`, `service: api` and the previous tag as `tag`. Find the previous tag in the GitHub releases, the Docker Hub tags or the infra deploy history, which records the tag of the last healthy deploy for the environment and the exact digest of the automatic rollback attempt. Do not run the workflow that deploys `latest` until a fixed release exists.

### Verification after rollback

- `GET /` answers `200` with the expected metadata version.
- `GET /health` answers `200` with `"status":"ok"` and `mongoose` up; a `503` means readiness is still failing.
- The container is healthy and the deployed image ID matches the intended tag in `docker inspect`.
- Record the recovered tag and the reason in the incident or release notes.
- Close the production incident issue opened by the deployment workflow once the recovered deployment is verified.

## External uptime monitoring

UptimeRobot monitors the API readiness endpoint in both environments. The monitor is external and is not provisioned by this repository; its inventory is:

| Environment | Method       | URL                                 | Expected result                             | Cadence   | Alert destination |
|-------------|--------------|-------------------------------------|---------------------------------------------|-----------|-------------------|
| Production  | GET, keyword | `https://api.goat-it.fr/health`     | HTTP `200` and body contains `"status":"ok"` | 5 minutes | Maintainer email  |
| Staging     | GET, keyword | `https://api.staging.goat-it.fr/health` | HTTP `200` and body contains `"status":"ok"` | 5 minutes | Maintainer email  |

The monitor checks readiness, so a MongoDB outage that turns `/health` into `503` or removes the keyword raises the alert. It does not replace the container liveness probe (`GET /`) or the Sentry 5xx alert. A 5-minute cadence bounds detection to about five minutes; a shorter cadence is a monitor setting, not a repository variable. This monitor is the SLI-3 evidence described in [Service level objectives](#service-level-objectives).

## Error tracking

Unexpected server errors and process-level crashes are reported to a Sentry SaaS project through the Sentry SDK (`@sentry/nestjs`), initialized once by `initializeSentry()` (`src/infrastructure/api/observability/sentry/helpers/sentry/sentry.helpers.ts`) as the first statement of `bootstrap()` (`src/infrastructure/api/server/server.ts`). The HTTP response contract is unchanged: the filter answers the shared generic `500` body with `statusCode`, `message` and `error`.

- Only the generic-500 path is reported: unknown exceptions and `ZodSerializationException` raised by the response interceptor. Mapped 4xx domain errors, other explicit `HttpException`s (including the health `503` and the throttler `429`) and Fastify-mapped responses never reach the tracker.
- The event carries the error class, the matched Fastify route template, the request method, the `500` status tag and stack frames reduced to file, function, line, column and in-app flag. The error value is always `[REDACTED]`; the full stack message header is dropped, and frames are dropped when the exception message spans several lines.
- No request, user, header, cookie, query, body, breadcrumb or server-name data is collected: every `dataCollection` surface is denied, `beforeSend` rebuilds the event from an allow-list and `beforeBreadcrumb` drops everything.
- Tracing is left unconfigured (`tracesSampleRate` and `tracesSampler` omitted) and the SDK's ambient `SENTRY_TRACES_SAMPLE_RATE` fallback is removed before init, so no tracing integration is installed and no span, transaction or SDK Fastify auto-capture path is loaded. SDK debug output is pinned off (`debug: false`), so an inherited `SENTRY_DEBUG` cannot print an event payload.
- The server-side log line records the exception class and the V8 frame lines only; the stack header and the exception message are dropped. The structured `request.error` event is the application record.
- Startup is fail-fast. `SENTRY_DSN` is required whenever `SENTRY_ENVIRONMENT` is `staging` or `production`; with `NODE_ENV=production` the environment must also be `staging` or `production`, and a deployment environment must not set `SENTRY_DISABLED=true`. Any violation aborts boot in `validateEnv()` before the tracker is initialized, so a deployment cannot start unmonitored.
- Release is the `package.json` version baked into the image. There is no `SENTRY_RELEASE`, no auth token and no source-map upload.

### Sentry failure modes

| Failure | Expected behaviour | Detection |
|---|---|---|
| Tracker unreachable or transport error | Events are dropped; responses, statuses and bodies are unaffected, and a request is never blocked. | A missing event for a known incident: the production 5xx alert stays silent. |
| A report call throws | `GlobalExceptionFilter` logs `Failed to report an unexpected error to Sentry` and still writes the shared `500` body. | The fixed log line in the host log stream. |
| Tracker configuration missing or malformed on a deployment host | Startup aborts in `validateEnv()`; the post-deploy health gate then fails the job. | A failed container start and a failed deployment job. |
| Uncaught exception | The event is captured, the client is closed within 2 000 ms and the process exits with code `1`, printing nothing. When another `uncaughtException` listener is installed, the SDK still captures but does not force the exit. A second uncaught exception raised while the close is pending is printed raw to stderr by the SDK; the two-second window is the only raw-error path. | Container restart plus the event in the Sentry project. |
| Unhandled promise rejection | The Sentry rejection integration is removed, so Node's default escalation to the uncaught-exception path stays intact and delivery remains best-effort. | Same as the uncaught-exception row. |

The rows above cover the tracker only.

### Enabling error tracking

Before deploying either environment, the Sentry project administrator must provision the project and its DSN, choose the Sentry data region, review the DPA and retention terms (then record them in `docs/privacy.md`), inject `SENTRY_DSN`, `SENTRY_ENVIRONMENT` (`staging` or `production`) and `SENTRY_DISABLED=false` into the host environment. The production project carries the `Production 5xx spike` metric alert recorded in [Service level objectives](#service-level-objectives); a new environment must configure the same rule, threshold and destination.

## Failure-mode and detection matrix

The matrix covers the dependency and runtime failures that change the API's observable behaviour. A missing detector is named explicitly instead of implying coverage.

| Failure mode | API behaviour | Container health | Detection signal |
|---|---|---|---|
| MongoDB unavailable | `/health` answers `503` (mongoose down). When no server is selectable, a data route answers the sanitized `500` within the 5-second server-selection window; when the driver still holds an established socket, the operation waits up to the 10-second socket timeout and may answer the 15-second response deadline `503` first. | Healthy: the container probe targets liveness `GET /` | UptimeRobot email alert on `/health`; the `503` is not sent to Sentry, while data-route `500`s feed the Sentry 5xx spike alert. |
| MongoDB slow or degraded | `/health` may stay `200` while the ping succeeds; data routes can fail on `socketTimeoutMS` or the 15-second response deadline | Healthy | Sentry 500 events and the Sentry 5xx spike alert; the SLO-2 burn-rate rule is specified but not wired ([Service level objectives](#service-level-objectives)) |
| Migration fails during deploy | The one-shot migration step exits non-zero; the API is not recreated and the old API keeps serving | Healthy: the previous container keeps running | The broker run fails and the watching deploy job fails; a production incident issue is opened or updated and the `Live Production` record is marked failed; `deploy-history.log` and `migration_changelog` show the last applied file; fix the migration, release, re-run, or restore the verified backup for destructive changes |
| Swagger documentation probe stalled (only when `SWAGGER_ENABLED=true`) | `/health` answers `503` after the 1-second documentation timeout; production leaves the flag unset | Healthy | UptimeRobot email alert on `/health`; the probe is absent when Swagger is disabled |
| Process crash or kill | The in-flight request fails; Docker restarts the API because the restart policy is `unless-stopped` | Briefly unhealthy, then healthy | An uncaught exception produces a Sentry event. A `SIGKILL` produces none, and a restart between two UptimeRobot checks can go unnoticed; the `docker inspect` restart count is available for manual inspection only, not as an alert. |
| Host failure or reboot | Every endpoint is unreachable until Docker and the stacks restart; `unless-stopped` brings the containers back after boot | None while the host is down | UptimeRobot email alert; no API-side signal |
| Bad release passes the post-deploy gate | The version stays live; the deployment job's gate passes | Healthy | Deploy history and release tag, plus user reports. Automatic rollback only reacts to a **failed** gate, so a bad release that passes `/health` is not detected automatically; manual rollback per this guide. |
| Error tracker unreachable | Responses are unaffected; tracker events are dropped | Healthy | A missing event for a known incident; the production 5xx alert stays silent (see [Sentry failure modes](#sentry-failure-modes)) |
| Configuration deploy | Owned by the private infra repository; only changed containers are recreated; the stack health check gates the run | Healthy after the check | Deploy history and health-check output |
| Full-stack update | Owned by the private infra repository and never triggered by this repository; the whole stack is recreated, including MongoDB, so a short full outage occurs | Recreated | Deploy history; the post-deploy probe; the legacy update path is retired |

## Service level objectives

Internal reliability targets for the production deployment. They define what "healthy enough" means, who owns it, what the error budget buys and when an alert fires. They are **not an SLA**: no contractual guarantee is offered to API consumers.

### Scope, owner and window

- **Owner:** `@antoinezanardi` — the `*` entry in `.github/CODEOWNERS`, acting as the single on-call and the only person who can approve a budget exception. There is no rotation.
- **Window:** rolling 30 days (720 hours). Every target uses the same window so budgets are comparable.
- **Environment:** production only. Staging and the acceptance-test stack are excluded; their failures are caught by CI.
- **In scope:**

  | Flow | Routes |
  |---|---|
  | Question browsing | `GET /questions`, `GET /questions/:id`, `POST /questions/search/random` |
  | Theme browsing | `GET /question-themes`, `GET /question-themes/:id` |
  | Readiness | `GET /health` and `HEAD /health`, probe traffic only |

  **Out of scope:** admin routes (`/admin/**`) — operator-driven traffic, failures immediately visible to the caller and 4xx-heavy by design; `GET /` (metadata and the container liveness probe), `/docs`, `/docs-json` and `/public/**`; CORS preflight; staging. Client errors (`4xx`) are excluded everywhere: they are the documented client-error contract, not a service failure.

### SLIs

| ID | SLI | Definition |
|---|---|---|
| SLI-1 | Read availability | `1 − (attempts that return status ≥ 500 or produce no response) / (all in-scope attempts)`. A timeout or a dropped connection is a failed attempt. |
| SLI-2 | Read latency | Fraction of in-scope attempts whose server-side duration is ≤ 250 ms. A timeout or a dropped connection counts as a failed attempt, so a no-response attempt cannot improve the latency ratio. |
| SLI-3 | Readiness | Fraction of `/health` probe attempts that return `200`. `503`, a timeout and a connection error are failures. |

`GET /health` answers `200` for `ok` and `degraded`, and `503` for `error` and `shutting_down`, so SLI-3 measures dependency readiness — MongoDB and the Swagger probe when enabled — not process liveness. 250 ms is a default OpenTelemetry and Prometheus histogram bucket boundary, so the latency ratio is exact rather than interpolated.

An attempt that produces no response can only be counted by a source outside the request handler: an in-process metrics endpoint and the API request logs see only attempts that reach the process, so the no-response component needs an independent client-side or upstream measurement — an upstream proxy or load-balancer access log, or a synthetic probe. The measurement-status table records this gap.

### Targets and error budgets

These are internal targets, calibrated by the first 30-day window. A target the measured baseline cannot support is adjusted through the revisit trigger below; that is not treated as a regression.

| SLO | SLI | Target | Budget over 30 days |
|---|---|---|---|
| SLO-1 | SLI-1 | ≥ 99.5 % of in-scope attempts succeed | 0.5 % — 216 minutes of full unavailability under uniform traffic |
| SLO-2 | SLI-2 | ≥ 95 % of in-scope attempts ≤ 250 ms | 5 % of in-scope attempts may exceed 250 ms or produce no response |
| SLO-3 | SLI-3 | ≥ 99.5 % of probe attempts succeed | 0.5 % — 216 minutes, about 43 failed probes |

A request-based budget varies with traffic during an outage: 216 minutes is full unavailability at a uniform request rate, so the same budget covers a different wall-clock outage when the traffic shifts.

The measured capacity baseline in [performance.md](performance.md#measured-capacity) records where the 250 ms criterion holds: the bounded question-list path (`GET /questions?limit=20`) meets it at its documented sustainable rate, and the random path is the lower ceiling. The first 30-day window calibrates the target; a target the measured baseline cannot support is adjusted through the revisit trigger, not treated as a regression. Planned maintenance consumes budget: on a single-node deployment a host restart is real unavailability, not an exempt window.

### Error-budget policy

The error budget is the release brake. Budget is consumed by production failures in scope; client `4xx`, staging, admin traffic and `/docs` do not consume it.

| Budget remaining | Action |
|---|---|
| > 50 % | Normal delivery. |
| 25–50 % | Review recent changes that correlate with the burn; no risky database or index work during peak hours. |
| < 25 % | Feature freeze: only fixes, dependency and security patches, and changes that reduce the failure rate. A post-incident review is required before feature work resumes. |
| 0 % (exhausted) | Freeze until a rolling 7-day window closes with no new failures. Roll back a suspected release using [Release and rollback](#release-and-rollback). |

- Every freeze and every exception is recorded on the tracking issue and named in the post-incident review, with the burn-rate alert that fired when one exists; while the burn-rate rules are not wired, name the UptimeRobot or Sentry evidence that triggered the freeze.
- Readiness budget is measurable today through UptimeRobot, so SLO-3 can be enforced immediately. Availability and latency budget accounting starts when a request-level measurement source exists; until then, Sentry 5xx events and UptimeRobot probe results are the available evidence, and a freeze based on them requires the owner's confirmation.
- A monitor-side probe failure counts as a readiness failure. Changing the monitor cadence, URL or keyword is an SLO change and is reviewed in the same way as a target change.

### Burn-rate alerts

Alert on the rate at which the budget is consumed, not on the raw error rate. Over a 30-day window, a burn rate `B` sustained for a window `W` consumes `B × W / 720` of the budget. With a 99.5 % SLO the budget ratio is 0.5 %, so `B = observed error ratio / 0.005`. For SLO-2 the budget ratio is 5 %, so its burn rate is `B = SLI-2 error ratio / 0.05`, where the SLI-2 error ratio is the fraction of in-scope attempts that are not ≤ 250 ms, including attempts that produce no response; for SLO-3 it is `B = failed-probe ratio / 0.005`.

| Alert | Burn rate | Long window | Short window | Budget consumed | Severity | Action |
|---|---|---|---|---|---|---|
| `<slo>-fast-burn` | 14.4× | 1 h | 5 min | 2 % | Page | Acknowledge immediately; check MongoDB and the release history. |
| `<slo>-slow-burn` | 6× | 6 h | 30 min | 5 % | Page | Investigate within the hour; open an incident issue. |
| `<slo>-budget-burn` | 1× | 3 days | 6 h | 10 % | Ticket | Triage the next working day; plan the fix or roll back. |

- One rule set per SLO, with `<slo>` replaced by `slo-1-availability`, `slo-2-latency` and `slo-3-readiness`. For SLO-2 the error ratio is the fraction of in-scope attempts that are not ≤ 250 ms, including attempts that produce no response; for SLO-3 it is the fraction of failed probe attempts.
- Both windows must exceed the multiplier before the alert fires: a spike that stays below both window thresholds does not page, and the short window makes the alert resolve once the burn stops. At the 5-minute readiness cadence one failed probe is 100 % of the short window, so the SLO-3 fast-burn rule would page on a single failed probe once the rule is wired.
- The short window is the flap protection. Any `for:` delay must stay below the short window (0 s, or 2 min only to absorb scrape lag).
- Alert contract: SLO id, long and short windows, current burn rate, budget consumed, affected flow and a link to this section.
- **These rules are specified but not wired.** No metrics pipeline evaluates them today; the alert routes below are the available detectors.

### Alert routes

| Signal | Rule | Threshold and destination | Environment |
|---|---|---|---|
| Readiness | UptimeRobot keyword monitor on `/health` | HTTP `200` and body contains `"status":"ok"`; maintainer email; 5-minute cadence | Production and staging |
| Server-error spike | Sentry metric alert `Production 5xx spike` (rule `2829374`) | `count()` of `http.response.status_code:500` above **5 in 10 minutes**; email through the `Send a notification for high priority issues` workflow (`1519825`) | Production |
| High-priority issues | Sentry issue alert `Send a notification for high priority issues` (`1519825`) | New or existing high-priority issue; email to issue owners, falling back to active members | All |
| Budget burn | Burn-rate rules above | Not wired | — |

The Sentry 5xx rule is a proxy for SLI-1: the SDK reports only the generic 500 path, so Fastify-mapped `503`s and the response-deadline `503` are not counted. UptimeRobot owns readiness detection. The Sentry project, rule and destination are configured outside the repository; this table records the deployed configuration as of 2026-12-06. Re-confirm it when the Sentry project or the maintainer contact changes.

### Measurement status

| SLI | Source available today | Gap |
|---|---|---|
| SLI-1, SLI-2 | None owned by the repository. Request logs are JSON on stdout and are not shipped or aggregated; there is no metrics endpoint. Sentry counts generic 500 events but has no request denominator. The measured capacity in [performance.md](performance.md#measured-capacity) is a one-off baseline, not continuous traffic. | A request-level metrics source is required: an in-process metrics endpoint or a host-level log aggregation for attempts that reach the API, plus an independent client-side or upstream source — an upstream proxy or load-balancer access log, or a synthetic probe — for attempts that produce no response. Follow-up tracked separately; do not extend request-log retention to reach a 30-day window. |
| SLI-3 | UptimeRobot at its 5-minute cadence: 8,640 probes per 30-day window, so one failed probe is 0.012 % of the window. | The monitor is configured outside the repository (see [External uptime monitoring](#external-uptime-monitoring)) and is not provisioned by this repository; a new environment must add the same monitor. |

### Revisit triggers

- The first 30-day window of production traffic and probe data, or the first capacity re-run after an index, aggregation, pagination bound, Node/Mongo major or deployment topology change.
- Two target breaches in one quarter.
- A request-level metrics source lands, which changes the measurement status and lets the burn-rate rules be wired.
- The production topology changes (a replica set, a second API instance or a managed MongoDB), which invalidates the single-node assumptions behind the 99.5 % targets.

## Out of scope

Remote log shipping and Kubernetes probes are intentionally not configured here. Automatic rollback on a failed gate is implemented in the private infrastructure pipeline; see [Release and rollback](#release-and-rollback). The numeric SLOs, error budget and burn-rate alert specification are in [Service level objectives](#service-level-objectives); manual rollback is documented above; UptimeRobot monitors readiness externally; error tracking is configured as described in [Error tracking](#error-tracking). The private infrastructure repository's hardening plan tracks the remaining host-level runtime gaps.

## GOAT audit decisions

Recorded GOAT audit decisions. /goat-audit, final-reviewer and plan-writer honor these entries until their revisit condition is met.

### [REL-18] Unknown errors are identified by class, not by message — Accepted risk (2026-11-20)

- **Finding:** `file:src/app/filters/global-exception/global-exception.filter.ts` logs only `exception.constructor.name` / `NonErrorThrown`, while REL-18 and OPS-16 still required the exception message server-side.
- **Decision:** The error log carries the exception class and frame lines only, never the message; that is the approved posture. Both criteria are rewritten to require a non-request-derived identity plus a redacted tracker event, and to forbid the raw message, its string form and the stack header.
- **Rationale:** The message can embed a connection string, a payload fragment or a user-supplied route segment; the tracker event carries the error class, route template, method, status and stack location, which is the triage path.
- **Revisit when:** the log record or tracker event carries request or content data beyond the error class, route pattern, method, status and stack frame location, or the tracker is disabled or replaced.
- **Checklist change:** REL-18 and OPS-16 rewritten; IDs, counts, Core and Reach marks unchanged. Original REL-18 criterion, restored if the revisit condition is met: "Every uncaught error becomes a JSON 500 with no stack trace, error detail or connection information sent to clients; unknown errors log their message server-side and no route can return an empty 200 or a partial body after a failure."
- **Recorded by:** orchestrator final review (feat/sentry-error-tracking)

### [OPS-18] Error attribution uses class, route and frames, not the message — Accepted risk (2026-11-30)

- **Finding:** `src/shared/infrastructure/helpers/security-events/security-events.helpers.ts` records the error class, route, status and frame lines and never the exception message, while OPS-18 still required "the error message and the source context".
- **Decision:** Every server-side error log carries a non-request-derived identity (class or fixed code) and the route pattern, and the frame location only when the error carries a stack; a non-Error throw logs only the fixed error class and the route pattern, with no frame location. The raw message stays out of the log, consistent with the [REL-18] decision above.
- **Rationale:** The message can embed a connection string, a payload fragment or a user-supplied route segment; the tracker event carries the error class, route template, method, status and stack location, which is the triage path.
- **Revisit when:** the log record or tracker event carries request or content data beyond the error class, route pattern, method, status and stack frame location, or the tracker is disabled or replaced.
- **Checklist change:** OPS-18 rewritten to "Every server-side error log carries a non-request-derived error identity (class or fixed code) and the route pattern, and the frame location only when the error carries a stack; a non-Error throw logs only the fixed error class and the route pattern, with no frame location; never the raw message, so failures can be counted and attributed per type when logs are aggregated."; IDs, counts, Core and Reach marks unchanged. Original criterion, restored if the revisit condition is met: "Every server-side error log carries enough structure — the error message and the source context — to count and attribute failures per type when logs are aggregated."
- **Recorded by:** /goat-audit (GOAT-AUDIT-2026-11-30)

### [OPS-22] Copy-pasteable rollback commands live in the private infrastructure runbook — Accepted risk (2026-12-02)

- **Finding:** `docs/operations.md` documents the release path, the previous-tag lookup, the rollback contract and the post-rollback verification, but the copy-pasteable rollback commands stay in the private `goat-it-infra` runbook; the public repository does not ship the production Compose file, host environment files or deploy scripts.
- **Decision:** Keep the public guide at the contract level and let the private runbook own the commands. The guide names the private repository as the owner and keeps the tag lookup and verification steps.
- **Rationale:** Publishing host paths, Compose project names and deploy script names would expose maintainer-only mechanics and drift with the private repository; the operator still has the previous-tag lookup and the verification contract.
- **Revisit when:** the production Compose file and deploy scripts move into this repository, or the private runbook becomes public.
- **Checklist change:** OPS-22 rewritten to "The operations guide documents how a release reaches staging and production, how to find the previous release tag, the manual rollback contract and the expected verification; when the public repository does not ship the deployment files, the copy-pasteable rollback commands may live in the private infrastructure runbook, and the guide names that owner."; IDs, counts, Core and Reach marks unchanged. Original criterion, restored if the revisit condition is met: "The operations guide documents how a release reaches staging and production and the manual rollback procedure with copy-pasteable commands and the expected verification."
- **Recorded by:** orchestrator final review (docs/align-infra-operations-security)

