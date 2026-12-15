# Security

The application security posture: authentication, validation, CORS, secrets, disclosure and known limitations. It records what the API enforces file by file, and every missing control is recorded under Known limitations.

## Table of Contents

- [Audience](#audience)
- [Related guides](#related-guides)
- [Authentication](#authentication)
- [Cross-origin resource sharing (CORS)](#cross-origin-resource-sharing-cors)
- [Input validation](#input-validation)
- [Error handling and information leakage](#error-handling-and-information-leakage)
- [Secrets and configuration](#secrets-and-configuration)
- [HTTP security headers](#http-security-headers)
- [Response caching](#response-caching)
- [Rate limiting](#rate-limiting)
- [Request correlation](#request-correlation)
- [Request body guard](#request-body-guard)
- [Vulnerability disclosure](#vulnerability-disclosure)
- [Dependency supply chain](#dependency-supply-chain)
- [Swagger documentation exposure](#swagger-documentation-exposure)
- [Logging](#logging)
- [Error tracking](#error-tracking)
- [Known limitations](#known-limitations)
- [GOAT audit decisions](#goat-audit-decisions)

## Audience

Contributors, reviewers and security reviewers.

Last reviewed: 2026-12-06.

## Related guides

- [architecture.md](architecture.md) — placement and boundaries.
- [operations.md](operations.md) — runtime and failure modes.
- [dependencies.md](dependencies.md) — supply chain.
- [privacy.md](privacy.md) — data posture.
- [SECURITY.md](../SECURITY.md) — disclosure policy and supported versions.

## Authentication

Route protection is decorator-based API-key authentication. There are no user accounts, sessions or tokens: the only two identities are two API keys — a game key and an admin key.

- `@GameAuth()` applies `GameApiKeyGuard` to the two game-facing controllers: `file:src/infrastructure/api/auth/providers/decorators/game-auth/game-auth.decorator.ts`, used by `file:src/contexts/question/infrastructure/http/controllers/question/question.controller.ts` and `file:src/contexts/question-theme/infrastructure/http/controllers/question-theme/question-theme.controller.ts`.
- `@AdminAuth()` applies `AdminApiKeyGuard` to the two admin controllers: `file:src/infrastructure/api/auth/providers/decorators/admin-auth/admin-auth.decorator.ts`, used by `file:src/contexts/question/infrastructure/http/controllers/admin-question/admin-question.controller.ts` and `file:src/contexts/question-theme/infrastructure/http/controllers/admin-question-theme/admin-question-theme.controller.ts`.

Both guards share one handler (`canActivateApiKeyGuardHandler`, `file:src/infrastructure/api/auth/helpers/auth/auth.helpers.ts`) which:

1. reads the `goat-it-api-key` request header (`file:src/infrastructure/api/auth/constants/auth.constants.ts`);
2. hashes the received key with HMAC-SHA256 using the boot secret;
3. compares the two fixed-length HMAC digests with `node:crypto` `timingSafeEqual`, checking their lengths first only because the comparison requires equal-length buffers — the digest length does not reveal the received key's length;
4. throws `UnauthorizedException` when the key is missing or does not match (`file:src/infrastructure/api/auth/errors/auth.errors.ts`).

The three API secrets are read once at boot by the validated-environment store. The admin and game keys are hashed into HMAC validators and discarded, and the HMAC secret is retained only inside those validator closures (`file:src/infrastructure/api/auth/helpers/authentication-config/authentication-config.helpers.ts`). The store exposes a runtime environment without the secrets through `getAppEnv()`, `ConfigService` never receives them, and the three variables are deleted from `process.env` after the validators are built (`file:src/infrastructure/api/config/helpers/config-module/config-module.helpers.ts`, `file:src/infrastructure/api/config/providers/services/app-config.service.ts`). No public accessor returns a plaintext API secret after boot. The MongoDB password follows the same cache pattern: the store derives the MongoDB connection settings once (`getMongoDatabaseConfig()`), keeps the password only in that cache for `AppConfigService.mongoDbConfig`, omits it from `RuntimeAppEnv` and `getAppEnv()`, never hands it to `ConfigService`, and `AppConfigService` deletes `MONGODB_PASSWORD` from `process.env` (`file:src/infrastructure/api/config/helpers/config-module/config-module.helpers.ts`, `file:src/infrastructure/api/config/providers/services/app-config.service.ts`). Minimum lengths — 32 characters for the HMAC secret, 24 for each key — are enforced at boot by the env schema (`file:src/infrastructure/api/config/schemas/env.schema.ts`). The same schema rejects identical `ADMIN_API_KEY` and `GAME_API_KEY` values, so the two audiences can never share a credential. Keys are high-entropy credentials, not passwords: `hashApiKey` documents that it must never be used for password hashing.

## Cross-origin resource sharing (CORS)

CORS is enabled at bootstrap and entirely configuration-driven (`file:src/infrastructure/api/server/server.ts`):

- the allowed origin is the validated `CORS_ORIGIN` env variable: either `*` or an `http(s)://` URL with a domain hostname — anything else fails boot (`file:src/infrastructure/api/config/validators/cors/cors.validator.ts`, `file:src/infrastructure/api/config/validators/cors/constants/cors.validator.constants.ts`);
- everything else is fixed by `createCorsConfig`: credentials are off, methods are `GET POST DELETE PATCH OPTIONS`, allowed headers are `Content-Type` and `Authorization` (`file:src/infrastructure/api/server/cors/helpers/cors.helpers.ts`, `file:src/infrastructure/api/server/cors/constants/cors.constants.ts`);
- the default origin is `*` (`file:src/infrastructure/api/config/constants/env.constants.ts`). The custom `goat-it-api-key` header is absent from the allow-list, so browsers cannot present it cross-origin; the API is consumed server-side by the first-party game, and browsers are not expected to hold API keys. `X-Request-Id` is the only exposed response header, so browser JavaScript can read the correlation ID without gaining API-key access, and the advertised methods do not include `PUT`, which no route implements (`file:src/infrastructure/api/server/cors/constants/cors.constants.ts`).

## Input validation

Every request DTO is validated by the global `ZodValidationPipe` (`file:src/app/app.module.ts`):

- request shapes are non-strict `z.object` schemas — Zod strips unknown keys, so extra fields never reach a use case or the database (`docs/architecture.md` §7.1; shapes under `src/contexts/question/application/dto/**` and `src/contexts/question-theme/application/dto/**`);
- response shapes are `z.strictObject`, so emitted fields are explicit, and `ZodSerializerInterceptor` parses every declared response at runtime — a drift becomes a generic 500 instead of a leaked or malformed body;
- shared Zod building blocks live in `src/shared/application/dto/zod/` (`validators/`, `refinements/`, `preprocessors/`); context-specific ones live under `src/contexts/<context>/application/dto/zod/`;
- sizes and counts are bounded by domain constants — author name 3–30 characters, 1–5 source URLs, 1–3 theme assignments (`file:src/contexts/question/domain/constants/question.constants.ts`) — and the env schema bounds ports and validates its own inputs at boot;
- `sourceUrls` must use `http` or `https`; `javascript:`, `data:` and `file:` schemes are rejected at the request and response boundary (`file:src/contexts/question/application/dto/zod/validators/question/question.dto.zod.validators.ts`), so a persisted URL cannot become a stored-XSS gadget in the web game;
- a validation failure becomes a 400 carrying the Zod issues as `validationDetails` (`file:src/app/filters/global-exception/global-exception.filter.ts`).

## Error handling and information leakage

`GlobalExceptionFilter` is the single composition point for HTTP errors (`file:src/app/filters/global-exception/global-exception.filter.ts`), registered with `APP_FILTER` (`file:src/app/app.module.ts`). The policy (`docs/architecture.md` §7.4): a domain error gets a specific 4xx status only when the client can act on it.

- Client-actionable mappings: not-found (`QuestionNotFoundError`, `QuestionThemeNotFoundError`, `QuestionThemeAssignmentAbsentError`), bad-request (already-archived, referenced-theme-archived, max/min themes, primary assignment not removable), conflict (slug exists, assignment exists, theme referenced by live questions) — see the filter's `domainErrorHttpExceptionFactories`.
- Everything else — including the four write/read-back errors intentionally classified as 500 and a response serialization failure raised by `ZodSerializerInterceptor` — falls through to the shared generic 500 body (`{ statusCode: 500, message: "Internal Server Error", error: "Internal Server Error" }`). Unknown errors and serialization failures are recorded server-side with the exception class and V8 frame lines only — never the message or the stack header — and reported to the error tracker as a redacted event (see [Error tracking](#error-tracking)); clients only ever see the generic 500 body.
- Domain error responses include the domain message and an `errorCode` derived from the class name (`file:src/shared/infrastructure/http/errors/helpers/errors.helpers.ts`), which the web game uses to localize errors.

## Secrets and configuration

- Configuration is validated against the Zod `APP_ENV_SCHEMA` at boot (`file:src/infrastructure/api/config/schemas/env.schema.ts`, `file:src/infrastructure/api/config/helpers/env/env.helpers.ts`) and loaded through `@nestjs/config` (`file:src/infrastructure/api/config/config.module.ts`). The three secret variables — `API_KEY_HMAC_SECRET`, `ADMIN_API_KEY`, `GAME_API_KEY` — have no default, so a missing or too-short value aborts startup; an identical `ADMIN_API_KEY`/`GAME_API_KEY` pair is rejected at boot with a validation error on the `GAME_API_KEY` field. `SERVER_HOST`, `SERVER_PORT`, `CORS_ORIGIN`, `MONGODB_HOST`, `MONGODB_PORT`, `MONGODB_DATABASE`, `MONGODB_USERNAME`, `MONGODB_PASSWORD` and `FALLBACK_LOCALE` are validated and fall back to their documented defaults (`file:src/infrastructure/api/config/constants/env.constants.ts`); in particular a missing `CORS_ORIGIN` defaults to `*`, and the optional MongoDB credentials default to empty for an unauthenticated database. Setting only one of `MONGODB_USERNAME` and `MONGODB_PASSWORD` is rejected at boot (`MONGODB_USERNAME and MONGODB_PASSWORD must be set together`); when both are set, the API and the migration runner authenticate against `MONGODB_DATABASE` with `authSource=<MONGODB_DATABASE>` and percent-encoded credentials. `SWAGGER_ENABLED` is a non-secret deployment knob that defaults to `false` and gates the Swagger UI and `/docs-json` (see [Swagger documentation exposure](#swagger-documentation-exposure)). The four `THROTTLER_*` rate-limiting values are non-secret deployment knobs: they are validated as positive integers with documented defaults and have no hard upper bound (`file:src/infrastructure/api/config/constants/env.constants.ts`). `NODE_ENV` is read directly outside `@nestjs/config` for log transport and env-file selection (`file:src/app/helpers/logger.helpers.ts`, `file:src/infrastructure/api/config/helpers/env/env.helpers.ts`), the deployment refinement in the env schema (`file:src/infrastructure/api/config/schemas/env.schema.ts`) and the production Swagger warning (`file:src/infrastructure/api/server/swagger/helpers/swagger.helpers.ts`); in production no env file is loaded at all (`ignoreEnvFile` in `file:src/infrastructure/api/config/helpers/config-module/config-module.helpers.ts`), so the process environment is the only configuration source.
- The tracked env files hold no real secrets: `env/.env.example` is a template and `env/.env.test` carries test-only values. Every other `.env*` path at any depth — including the `env/.env.<NODE_ENV>` file selected at boot — is local-only and git-ignored by a single `.env*` rule that re-includes only those two files (`.gitignore`). The Dockerfile copies no env files into the image, and `.dockerignore` removes every `.env*` and credential pattern from the build context; secrets are supplied by the deployment environment (`Dockerfile`, `.dockerignore`).
- Host deployment secret storage and rotation are owned by the [`goat-it-infra`](https://github.com/antoinezanardi/goat-it-infra) repository, which is the only repository that holds VPS SSH keys. This repository holds the `goat-it-shepherd` App ID and private key (`GOAT_IT_SHEPHERD_APP_ID`, `GOAT_IT_SHEPHERD_PRIVATE_KEY`); the deploy jobs mint two one-hour installation tokens from them: a broker token scoped to `antoinezanardi/goat-it-infra` with Actions read/write to dispatch and watch the broker workflow and download its summary, and a visibility token scoped to this repository with `contents: read`, `deployments: write`, `pull-requests: write` and `issues: write` to record the deployment, comment on the release pull request and open the production incident. Neither token can reach the host. The private key is a high-value secret shared by the installed repositories: rotate it on suspicion. The target host runtime injects the values from host environment files at deploy time; they are not baked into the image. This repository stores only the CI secrets listed in [ci-cd.md](ci-cd.md#secrets-and-environments).
- API key material and the MongoDB password are removed from `process.env` and from the validated environment once the boot-time validators and MongoDB connection settings are built; only the HMAC secret survives inside the validator closures and the password only in the MongoDB connection-settings cache (`file:src/infrastructure/api/config/helpers/config-module/config-module.helpers.ts`, `file:src/infrastructure/api/auth/helpers/authentication-config/authentication-config.helpers.ts`, `file:src/infrastructure/api/config/providers/services/app-config.service.ts`), and the production image build fails if secrets end up in the compiled output: `pnpm run check:secrets-in-built-output` (`Dockerfile`, `package.json`, `scripts/checks/secrets/check-secrets-in-built-output.sh`).
- The production image runs under `tini` as PID 1 and as the non-root `node` user (`Dockerfile`).

## HTTP security headers

Security headers are written by the native NestJS security hook, enabled once at bootstrap with `app.useSecurityHeaders()` (`file:src/infrastructure/api/server/security-headers/helpers/security-headers.helpers.ts`), so ordinary responses, handler and filter errors and `404`s carry its headers. The root `onRequest` hook adds `Permissions-Policy` early, and two Fastify error paths are covered explicitly: a custom `clientErrorHandler` writes the baseline headers on raw `400`/`408`/`431` responses, and `frameworkErrors` applies them to router-level `400`/`414` replies (`file:src/infrastructure/api/server/fastify/helpers/fastify-error-response/fastify-error-response.helpers.ts`). Values live in `file:src/infrastructure/api/server/security-headers/constants/security-headers.constants.ts`:

| Header | Value and rationale |
|---|---|
| `Content-Security-Policy` | Nest's default policy with `upgrade-insecure-requests` removed, so the Swagger UI keeps loading over local HTTP. |
| `Strict-Transport-Security` | `max-age=31536000`, host-only: `includeSubDomains` and `preload` are explicitly `false` (Nest defaults `includeSubDomains` to `true`). |
| `X-Content-Type-Options` | `nosniff`. |
| `X-Frame-Options` | `DENY`. |
| `Referrer-Policy` | `no-referrer`. |
| `Cross-Origin-Resource-Policy` | `same-site`, so the game hosts under `goat-it.fr` can embed game assets while unrelated sites cannot. This is site-wide, not an exact host allow-list. |
| `Cross-Origin-Opener-Policy` | Nest's default `same-origin`; `Cross-Origin-Embedder-Policy` is intentionally absent. |
| `Permissions-Policy` | `camera=()`, `microphone=()`, `geolocation=()`, `payment=()`, `usb=()` — written by a root Fastify request hook registered at bootstrap before the application is created, because the Nest options do not expose the header. |
| `X-Powered-By` | Removed. |

CORS preflight responses short-circuit the request-phase hooks (`@fastify/cors` answers `OPTIONS` before they run), so a root `onSend` fallback fills every missing header on `OPTIONS` replies only. It is idempotent, never overwrites an existing value, and leaves `Access-Control-*`, the status, the content length and the body untouched. The CORS configuration still keeps `goat-it-api-key` out of `Access-Control-Allow-Headers`, so browser API-key calls remain unsupported (see [Cross-origin resource sharing](#cross-origin-resource-sharing-cors)).

## Response caching

One root Fastify `onSend` hook (`file:src/infrastructure/api/server/cache/helpers/cache.helpers.ts`) sets `Cache-Control: no-store` and merges `Vary: Accept-Language` on every response: business reads, documentation, errors, health, `OPTIONS` and missing routes. The merge is case-insensitive, never duplicates a token and keeps an existing `*` authoritative.

The single exception is a real file response under `/public/` that still carries the `@fastify/static` signature: a `200`, `206` or `304` with `Cache-Control: public, max-age=0` and at least one of `ETag`/`Last-Modified`. Those responses keep the plugin headers, their validators and `Accept-Ranges`, and gain no `Vary`. The exemption is not a path prefix: `/public/unknown` and `/public/` answer `404` and are `no-store`, and the Swagger assets under `/docs/**` are `no-store` even though a static plugin serves them.

`GlobalExceptionFilter` repeats `Cache-Control: no-store` and the merged `Vary` through the shared helper `file:src/shared/infrastructure/helpers/response-headers/response-headers.helpers.ts`, on both its `FastifyReply` and `ServerResponse` branches, because a middleware error replies through a synthetic Fastify reply that has no `onSend` chain.

These headers never change a status, a body, a `Content-Type`, an error classification or an error code. `no-store` is advisory: a misconfigured intermediary can still cache, so it does not replace proxy configuration.

## Rate limiting

Every business Nest route is limited by a global Nest guard registered with `APP_GUARD` by `ApiThrottlerModule` (`file:src/infrastructure/api/server/throttler/throttler.module.ts`, imported by `file:src/app/app.module.ts`). The guard is a `ThrottlerGuard` subclass (`file:src/infrastructure/api/server/throttler/providers/guards/api-throttler/api-throttler.guard.ts`) backed by the library's in-process storage.

| Tier | Default window | Default budget | Environment keys |
|---|---:|---:|---|
| `default` (burst) | 1 second | 20 requests | `THROTTLER_DEFAULT_TTL_SECONDS`, `THROTTLER_DEFAULT_LIMIT` |
| `sustained` | 60 seconds | 300 requests | `THROTTLER_SUSTAINED_TTL_SECONDS`, `THROTTLER_SUSTAINED_LIMIT` |

- The four values are validated as positive integers at boot with the documented defaults (`file:src/infrastructure/api/config/schemas/env.schema.ts`, `file:src/infrastructure/api/config/constants/env.constants.ts`) and are documented in `env/.env.example`. Each tier blocks for its own window length; there is no separate block-duration variable.
- The quota is **API-wide per client**, not per route: the storage key is a SHA-256 digest of the tier name plus the library-normalized tracker, with no controller or handler name, so two different business handlers share one budget for the same client (`generateKey` in `file:src/infrastructure/api/server/throttler/providers/guards/api-throttler/api-throttler.guard.ts`). The tracker is the library's normalized `request.ip` (IPv4 as-is, IPv6 masked to its `/64` subnet); an unresolvable IP collapses into one shared fallback bucket instead of being exempted. Proxy trust is off unless `TRUST_PROXY` names the exact reverse-proxy peer, and only then does Fastify resolve the forwarded client address; an untrusted peer's `X-Forwarded-For` is ignored (`file:src/infrastructure/api/server/fastify/helpers/fastify/fastify.helpers.ts`, `file:src/infrastructure/api/config/schemas/env.schema.ts`).
- The guard runs before the audience API-key guards and before `ZodValidationPipe`, so an unauthenticated or schema-invalid business request still consumes budget and can receive `429` before `401`/`400`. A request rejected earlier by `LocalizationMiddleware` (invalid `Accept-Language`) never reaches the guard and therefore consumes nothing.
- `GET /`, `GET /health` and `HEAD /health` skip both tiers with `@SkipThrottle` (`file:src/app/controllers/app.controller.ts`, `file:src/infrastructure/api/health/controllers/health.controller.ts`), so probes stay available and never consume a client budget. No business handler is exempt.
- Below the limit, responses carry `X-RateLimit-Limit`, `X-RateLimit-Remaining` and `X-RateLimit-Reset` for the `default` tier and the `-sustained` variants for the second tier; reset values are seconds until reset, not epoch timestamps. Cross-origin browser JavaScript cannot read those headers: `X-Request-Id` is the only exposed response header, and `X-RateLimit-*` and `Retry-After` stay unexposed.
- A blocked request is an infrastructure `HttpException` carrying the shared body `{ "statusCode": 429, "error": "Too Many Requests", "message": "Too many requests", "errorCode": "too-many-requests" }` and one plain `Retry-After` in seconds; the library's suffixed retry headers are suppressed (`file:src/infrastructure/api/server/throttler/providers/guards/api-throttler/api-throttler.guard.ts`). `GlobalExceptionFilter` forwards the body unchanged and the response stays `no-store`. `too-many-requests` is a stable infrastructure code and is **not** part of the domain-error mapping table.
- Counters live in process memory only: no MongoDB collection, no repository port, no persistence, and no logging of IPs, hashes, keys or counters. A blocked request emits the structured `request.throttled` event with the route pattern and retry delay only. A restart clears every counter, and the limits apply per instance.
- `/docs`, `/docs-json`, `/public/**` and CORS preflight sit outside the Nest controller guard chain: they are **not** rate limited by this guard and would need a separate edge control.

## Request correlation

Every request receives one server-generated identifier. `createFastifyAdapter` registers Fastify's `genReqId` with `node:crypto.randomUUID()` and keeps the inbound request-ID header option disabled, so a caller-supplied value is ignored (`file:src/infrastructure/api/server/fastify/helpers/fastify/fastify.helpers.ts`).

- Two root hooks registered before `NestFactory.create()` return the value in `X-Request-Id` (`file:src/infrastructure/api/server/request-id/helpers/request-id.helpers.ts`, wired by `file:src/infrastructure/api/server/server.ts`): an `onRequest` hook that writes it on the Fastify reply and on the raw Node response before Nest middleware, so a middleware rejection answered through `writeHead` keeps it, and an `onSend` hook that covers normal replies, CORS preflight and application error replies, including `404` and the throttler `429`.
- The header changes no status code, no body and no `Retry-After` value; no JSON shape carries the identifier, so every documented success and error contract is unchanged.
- It is a correlation value only: never an authentication credential, never a rate-limit identity, and never derived from client input.
- The documented transport exceptions still apply: a low-level `400`/`408`/`431` and a router-level `400`/`414` bypass the request hooks and may lack the header. The contract covers application-managed responses.

## Request body guard

Request bodies are bounded at the HTTP boundary by `createFastifyAdapter` (`file:src/infrastructure/api/server/fastify/helpers/fastify/fastify.helpers.ts`, values in `file:src/infrastructure/api/server/fastify/constants/fastify.constants.ts`), which `server.ts` passes to `NestFactory.create` together with `NEST_APPLICATION_OPTIONS` (`bufferLogs: true`, `bodyParser: false`; `file:src/infrastructure/api/server/constants/server.constants.ts`):

- Fastify's `bodyLimit` is 512 KiB (524,288 bytes), so an oversized body is refused with 413 before it is buffered;
- only JSON is accepted for body-bearing write routes: Fastify's built-in JSON parser is kept and its default `text/plain` parser is removed, so `application/x-www-form-urlencoded` and `text/plain` bodies get 415, and so does a request that carries bytes without any `Content-Type`;
- `bodyParser: false` in `NEST_APPLICATION_OPTIONS` keeps Nest from registering its own parsers, and a bodyless request without `Content-Type` reaches route validation instead of being refused by a parser;
- malformed or explicitly empty JSON returns 400, and a syntactically valid body that fails its Zod DTO keeps the existing `Invalid request payload` 400.

`GlobalExceptionFilter` normalizes only the Fastify error codes it recognizes (`FST_ERR_CTP_*`) and never echoes parser text, route paths or Fastify codes; the documented envelopes live in `docs/api-contract.md`. The lifecycle bounds around this guard are in `docs/operations.md`.

## Vulnerability disclosure

The disclosure policy, supported versions, response target and reporting channel are in [SECURITY.md](../SECURITY.md). Private vulnerability reporting is enabled on GitHub. During GOAT audit triage, non-sensitive findings are filed as public issues carrying the `🐐 goat-audit` label; 🔒 findings (an exploitable path today, secret or personal-data exposure, a missing control that gives an attacker a roadmap) are filed as private draft security advisories instead; the local report records the finding (its Appendix B artifact is the returned GHSA id and advisory URL), and no exploitable detail is referenced in any public artifact before remediation.

## Dependency supply chain

- **Vulnerability alerts and fix PRs.** Dependabot alerts are enabled at the repository level, which provides a feed for advisories affecting transitive dependencies. Two custom auto-triage rules auto-dismiss development-scope low and medium alerts, so the open alerts follow the audit thresholds: production alerts of any severity and development high or critical alerts stay open. Dependabot security updates are disabled. Renovate remains the version updater and runs with `osvVulnerabilityAlerts: true`, which opens fix PRs for known-vulnerable **direct** dependencies only. Transitive advisories are covered by the alerts feed, the pull-request audits and the three-hour `dependency-security-fix` workflow, which opens one reviewable pull request to `develop` when `pnpm audit --fix=update` clears every blocking pull-request check, or one tracking issue when it cannot; when the status flips it closes the superseded artifact, retiring the tracking issue once a verified fix pull request is published and the fix pull request once the advisory set becomes unfixable. The workflow never adds an override and never auto-merges.
- **Install-time supply-chain policy.** `pnpm-workspace.yaml` requires every package, including transitive ones, to be at least three days old (`minimumReleaseAge: 4320`), fails resolution when no version in range is old enough (`minimumReleaseAgeStrict: true`), enforces the declared Node floor with `engineStrict: true`, enables `trustPolicy: no-downgrade` with a one-year ignore window, rejects exotic transitive sources and unapproved build scripts, and disables package-shipped agent skills (`skills.dirs: []`). `trustLockfile` stays `false`, so every `pnpm install --frozen-lockfile` re-verifies the loaded lockfile. The `node_modules` cache is keyed on the lockfile, the workspace install policy, both `package.json` files and `configs/node/.node-version`, so a manifest, policy or Node change forces a fresh verified install. An emergency security patch younger than three days is prepared with `pnpm audit --fix`, which writes a scoped override and, when the age floor would block the patched version, a `minimumReleaseAgeExclude` entry that `minimumReleaseAgeExcludePrune` later removes; the override is recorded in [dependencies.md](dependencies.md#scoped-overrides) with its advisory and exit condition. The default policy accepts that a security fix may stay red until it matures. The scheduled `dependency-security-fix` workflow is the only non-frozen dependency-resolution step in CI: it can move a direct dependency's declared range in `package.json` to the minimum patched version, then immediately re-verifies the candidate manifests and lockfile with `pnpm install --frozen-lockfile` before opening the pull request, and every other CI install stays frozen. The manual `pnpm audit --fix` emergency path is unchanged. See [dependencies.md](dependencies.md#install-time-supply-chain-policy).
- **npm publication.** `@goat-it/schemas` publishes through OIDC trusted publishing (`id-token: write`) with `pnpm publish --provenance`; no long-lived npm token is stored in the repository or the workflow environment.
- **Continuous audit.** Every pull request runs `pnpm dedupe --check`, `pnpm audit --prod --audit-level=low` (fails on any advisory in the production closure), `pnpm audit --audit-level=high` (fails on high or critical advisories in the full tree), a deprecation audit and `pnpm audit engines` (fails on any package incompatible with the supported Node and platforms) through `.github/actions/audit-dependencies`; the license check follows. The deprecation audit covers the production closure (`pnpm audit deprecations --prod`) on pull requests to `develop` and the full tree (`pnpm audit deprecations`) on release pull requests to `main`. The full-tree scope also runs in the Prepare Release workflow before the release commit is created and in the weekly scheduled workflow, so development-only tooling deprecations gate releases without blocking every pull request. The weekly scheduled workflow repeats the blocking audits from the default branch and publishes a non-blocking full-tree severity report to the job summary; the three-hour `dependency-security-fix` workflow runs the same blocking pull-request scope from `develop`, generates the in-range fix and opens one reviewable pull request or one tracking issue. The remaining moderate and low development findings are recorded in [dependencies.md](dependencies.md); development high or critical findings block the pipeline.
- **License allowlist.** The same action runs `pnpm run check:licenses`, which reads the production SBOM (`pnpm sbom --sbom-format cyclonedx --prod`) and compares each component with `configs/licenses/allowed-licenses.json`. The closure is derived from the root `package.json` (`dependencies` and `optionalDependencies`) and the SBOM graph, because the `--prod` SBOM lists dev-only packages too. Permissive licenses are allowed globally. Two package-scoped exceptions are recorded: `sentry` uses `FSL-1.1-Apache-2.0` (source-available; it only forbids a competing product and converts to Apache-2.0 after two years) and `caniuse-lite` uses `CC-BY-4.0` (attribution-only browser data). A new copyleft, source-available or unknown expression fails the pull request.
- **Scope.** The production audit and license check cover the deployed application's closure; the full-tree audit also covers every development dependency. The scoped overrides and the duplicate-major posture are recorded in [dependencies.md](dependencies.md). They do not replace a consumer-side review of the published `@goat-it/schemas` package, which declares no runtime dependency, a required `zod` peer and an optional `@faker-js/faker` peer used only by `./testing/*`.

## Swagger documentation exposure

Swagger is gated by `SWAGGER_ENABLED` (`file:src/infrastructure/api/config/schemas/env.schema.ts`), which defaults to `false` (`IS_SWAGGER_ENABLED_DEFAULT_ENV` in `file:src/infrastructure/api/config/constants/env.constants.ts`). The tracked `env/.env.example` and `env/.env.test` set it to `true` for local development and acceptance; the repository's deployment environments leave it unset, so `setupSwaggerModule(app)` does not run and `/docs` and `/docs-json` are not mounted there (`file:src/infrastructure/api/server/server.ts`). The flag is a deliberate operational choice, not an environment-name convention: a fork or a consumer deploying the image enables docs only when it accepts the exposure, and boot logs a warning when the flag is enabled with `NODE_ENV=production` (`shouldWarnAboutSwaggerProductionExposure` in `file:src/infrastructure/api/server/swagger/helpers/swagger.helpers.ts`, message in `file:src/infrastructure/api/server/swagger/constants/swagger.constants.ts`). When enabled, the docs routes require no API key, sit outside the rate limiter and list every endpoint — admin routes included. The OpenAPI contract is still published in the repository acceptance baseline (`tests/acceptance/features/app/openapi/openapi-contract.baseline.json`) even when the live UI is off. The readiness probe includes the documentation endpoint only when Swagger is enabled (see [Operations § Health endpoint](operations.md#health-endpoint)).

## Logging

Logging is pino via `nestjs-pino` (`file:src/app/app.module.ts`, `file:src/app/helpers/logger.helpers.ts`): pretty-printed in development, plain JSON in production, with `bufferLogs` and the pino logger installed at bootstrap (`file:src/infrastructure/api/server/server.ts`).

The policy is enforced by configuration. `getLoggerConfiguration` installs an allow-list request serializer, an allow-list response serializer and a `redact` block; the transport switch is unchanged.

- A normal request emits one completion line with the request ID, the method, the path without its query string, the status code and the response time. It never carries a header, the client address or port, the user-agent, the request body or a query value.
- `redact` censors every `headers` map at depths 0–2 and the credential names `authorization`, `cookie`, `apiKey`, `gameKey`, `token`, `password`, `secret`, `apiKeyHash` and `hmacSecret` at depths 0–2, plus `remoteAddress` and `remotePort`. It is the second layer: the serializer is the primary control for the automatic request line, and redaction covers a future manual `{ req }`, `{ request }` or credential-field log.
- Unknown errors and response serialization failures emit `request.error` with the exception class and the V8 frame lines of its stack. The stack header, which embeds the exception message, is dropped, so a message that contains a connection string, a payload fragment or a user-supplied route segment never reaches the log stream (`file:src/app/filters/global-exception/global-exception.filter.ts`, `file:src/app/filters/global-exception/helpers/error-stack/error-stack.helpers.ts`).

### Structured security events

The application emits four allow-listed events. Each record also carries the pino request binding and the logger context: `req.id`, `req.method` and `req.url` with its query string removed. On a parameterized route, `req.url` is the requested path and therefore contains the path-parameter values; the event's own `route` field is always the matched template.

| Event | Level | Fields | Emitted when |
|---|---|---|---|
| `auth.failed` | `warn` | `status` (401), `route`, `audience` (`admin`/`game`), `reason` (`missing`/`invalid`/`unknown`) | the API-key guard rejects a missing, invalid or unexpectedly failing key |
| `request.validation.failed` | `warn` | `status` (400), `route`, `issueCount` | the Zod validation pipe rejects a payload |
| `request.throttled` | `warn` | `status` (429), `route`, `retryAfterSeconds` | the rate limiter blocks a request |
| `request.error` | `error` | `status` (500), `route`, `errorClass`, `stack` (frame lines only, omitted when absent) | an unexpected exception reaches the generic 500 |

- `route` is the matched Fastify route template, for example `/questions/:id`, or the literal `unknown` when the request did not match a route. It never contains a path-parameter value or a query string.
- The allow-listed event fields never carry the API key, a header, the request body, a query value, a path-parameter value, a client address or a user-agent. The pino request binding described above is separate from those fields, and its `req.url` can contain a path-parameter value on a parameterized route.
- `request.throttled` is tier-agnostic: the library does not expose the tier name at the rejection point, and its storage key and tracker are never logged.
- Explicit 5xx `HttpException`s, the `503` response deadline, `404`/`409` responses and Fastify body-parser `400`s do not emit a security event; only the generic unknown-error branch emits `request.error`.

## Error tracking

Unexpected server errors and process crashes are reported to a Sentry SaaS project through the Sentry SDK (`@sentry/nestjs`), initialized once in `bootstrap()` (`file:src/infrastructure/api/server/server.ts`) from `file:src/infrastructure/api/observability/sentry/helpers/sentry/sentry.helpers.ts`.

- Only the generic-500 path of `GlobalExceptionFilter` reports an event: unknown exceptions and `ZodSerializationException` raised by the response interceptor. Mapped 4xx, other explicit `HttpException`s (health `503`, throttler `429`) and Fastify-mapped responses do not.
- The event carries the error class, the matched route template, the method, the `500` status tag and stack frames only. Every `dataCollection` surface is denied, breadcrumbs and tracing are off, server-name collection is off, and `beforeSend` rebuilds the event from an allow-list instead of deleting fields, so an unknown SDK field cannot leak.
- The error value is always `[REDACTED]`, the stack's message header is dropped, and frames are dropped for a multiline-message exception, so neither an internal message nor a connection string can reach the tracker. The request object itself is never handed to the SDK.
- `SENTRY_DSN`, `SENTRY_DISABLED` and `SENTRY_ENVIRONMENT` are validated at boot; a DSN is required whenever the environment is `staging` or `production`, `NODE_ENV=production` also requires `staging` or `production`, and `SENTRY_DISABLED=true` is rejected on a deployment environment (`file:src/infrastructure/api/config/schemas/env.schema.ts`). SDK debug output is pinned off (`debug: false`), so an inherited `SENTRY_DEBUG` cannot print an event payload. No tracker token or source-map credential is stored in the repository, and the tracked env files hold no live DSN.
- The production 5xx alert is a Sentry-project setting owned by the project administration. Its deployed rule, threshold and destination are recorded in the [operations guide](operations.md#alert-routes); the allow-list and the processor record live in `docs/privacy.md`.

## Known limitations

- **Transport-level responses carry the baseline security and cache headers, but not `X-Request-Id`.** A low-level `400`/`408`/`431` is written by the custom `clientErrorHandler` and a router-level `400`/`414` by `frameworkErrors`, so both carry the security matrix and the cache policy; the request identifier stays application-managed only (`docs/operations.md`).
- **`Strict-Transport-Security` (HSTS) is emitted statically, including on direct plain-HTTP responses.** The proxy peer is trusted for client-address resolution, but the security-header hook still writes a static and `includeSubDomains`/`preload`-free `max-age=31536000` value and does not gate it on `request.protocol`. The public path terminates TLS at the proxy, public HTTP is redirected to HTTPS, and the operator rollout publishes the API port on host loopback only. Revisit if the app listener becomes publicly reachable over HTTP or a scheme-gated policy is adopted.
- **A second uncaught exception during the tracker shutdown window is printed raw to stderr.** When a second exception occurs while the first Sentry client close is pending (bounded to two seconds), the SDK's `logAndExitProcess` bypasses the application `onFatalError` and writes the raw error to stderr. It is not sent to the tracker.

## GOAT audit decisions

Recorded GOAT audit decisions. /goat-audit, final-reviewer and plan-writer honor these entries until their revisit condition is met.

### [SEC-54] Swagger stays an explicit production opt-in — Accepted risk (2026-12-02)

- **Finding:** `APP_ENV_SCHEMA` (`file:src/infrastructure/api/config/schemas/env.schema.ts`) accepts `SWAGGER_ENABLED=true` with `NODE_ENV=production`, and `bootstrap()` (`file:src/infrastructure/api/server/server.ts`) then mounts `/docs` and `/docs-json` anonymously, outside the rate limiter.
- **Decision:** Keep the flag as a deliberate operator opt-in instead of rejecting it in production or protecting the routes with the admin key; boot logs a warning when it is enabled with `NODE_ENV=production`, the repository's deployment environments leave it unset, and this choice is recorded here.
- **Rationale:** The live documentation is needed only outside production (the OpenAPI contract ships as the acceptance baseline), and a hard `NODE_ENV` rejection would prevent a fork or a self-hosted consumer from publishing the docs deliberately. `goat-it-api-key` cannot authenticate the Swagger UI's browser sub-resource requests, so an in-app key guard would require a separate Basic-auth or edge mechanism. The boot warning keeps the exposure observable without blocking it.
- **Revisit when:** a production deployment enables Swagger without a recorded exposure decision, an authenticated or edge-protected documentation route lands, or the flag stops being the only documentation switch.
- **Checklist change:** [SEC-54] title rewritten to "Swagger exposure in production is an explicit operator opt-in" and criterion rewritten to "`/docs` and `/docs-json` are disabled in production by default (`SWAGGER_ENABLED` defaults to `false`), enabling them in production is an explicit operator opt-in recorded in `docs/security.md`, and boot logs a warning when the flag is enabled with `NODE_ENV=production`; outside production they may stay open."; IDs, counts, Core and Reach marks unchanged. Original title, restored if the revisit condition is met: "Swagger is not publicly reachable in production"; original criterion, restored if the revisit condition is met: "`/docs` and `/docs-json` are disabled in production or protected by the admin API key; outside production they may stay open, and the choice is recorded in `docs/security.md`."
- **Recorded by:** orchestrator final review (fix/api-writes-and-exposure)
