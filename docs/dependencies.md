# Dependencies and supply chain

The dependency-resolution decisions: scoped `pnpm` overrides that pin vulnerable transitive packages to patched versions, the duplicate-major inventory of the installed graph, and the audit policy that enforces both.

## Table of Contents

- [Audience](#audience)
- [Related guides](#related-guides)
- [Audit policy](#audit-policy)
- [Scoped overrides](#scoped-overrides)
- [Duplicate majors](#duplicate-majors)
- [Re-check procedure](#re-check-procedure)

## Audience

Maintainers who update dependencies or triage an advisory.

## Related guides

- [ci-cd.md](ci-cd.md) — CI audit jobs and versioning rules.
- [security.md](security.md) — disclosure posture and the production dependency policy.
- [operations.md](operations.md) — release verification.

## Audit policy

| Surface              | Command                                 | Threshold        |
|----------------------|-----------------------------------------|------------------|
| Production closure   | `pnpm audit --prod --audit-level=low`   | any advisory     |
| Full dependency tree | `pnpm audit --audit-level=high`         | high or critical |
| Weekly report        | `scripts/report-dependency-audit.sh`    | all severities   |

The production closure must stay at zero advisories of any severity. The full tree may carry moderate or low development findings, but no high or critical finding. The stricter production threshold is affordable because the deployed closure is small and its audits are clean; the full tree is larger and its remaining findings are development-only, so blocking on them would keep the pipeline red for tooling that never ships.

The Dependabot alerts feed mirrors these thresholds: two custom auto-triage rules auto-dismiss development-scope low and medium alerts, so production alerts of any severity and development high or critical alerts stay open. Dependabot evaluates the default branch (`main`), so the feed lags the integration branch by one release and never replaces the pull-request audits.

The remaining full-tree findings at the last full review (2026-11-25) are all development-only and are re-checked on every relevant Renovate update:

| Package     | Severity | Advisory                                                                                                                  | Consumer                         | Why accepted                                                                 |
|-------------|----------|---------------------------------------------------------------------------------------------------------------------------|----------------------------------|------------------------------------------------------------------------------|
| `minimatch` | moderate | GHSA-g3hv-75wg-m249                                                                                                       | Stryker, `@swc/cli`, Nest CLI    | dev tooling; the patched 11.0.1 is a major jump for the pinned 9/10 lines (the 11 line is already patched) |
| `qs`        | moderate | GHSA-4mjr-xmp4-gh2g, GHSA-q8mj-m7cp-5q26, GHSA-x5fp-wj9c-mxmx, GHSA-6pq8-jhm2-2vcw                                        | Stryker (`typed-rest-client`)    | dev test runner; patched 6.16.1 requires a new range from `typed-rest-client` |

## Scoped overrides

`overrides` are declared in `pnpm-workspace.yaml`. The scoped entries are security pins: a `parent>child` selector that normally stays inside the parent's declared semver range and pins the same major. A pin is kept only while the parent's declared range lower bound is below the patched version; once the parent's own range can no longer select a vulnerable copy, the pin is removed (see the exit condition below). `esbuild` is a global patch pin shared by several build consumers. Three entries are deliberate exceptions: `conventional-changelog-writer` is global and crosses `@semantic-release/release-notes-generator@14`'s `^8` range because the conventionalcommits@10 preset needs writer 9 (recorded in `CHANGELOG.md`); the `cosmiconfig@8>js-yaml` and `cosmiconfig@9>js-yaml` pins sit at `^5.5.0` although both parents declare `^4.1.0`, because cosmiconfig 8 and 9 only call `js-yaml.load`, which 5.x provides, and 5.5.0 deduplicates with cosmiconfig 10. All three exceptions only affect tooling.

Renovate updates the values when a newer satisfying version exists (the `npm` manager extracts `pnpm-workspace.overrides`, introduced in Renovate 43.110.0), but it never removes an override and `osvVulnerabilityAlerts` only covers direct dependencies, so an override entry does not receive an OSV pull request. The full-tree audit is the safety net, and the exit condition below is the manual retirement trigger. The pin may be newer than the exit threshold: the exit is about the parent's declared lower bound, not the pin.

| Override                                              | Pin        | Advisory IDs                                                                                                                   | Exit condition (parent lower bound reaches)                                     |
|-------------------------------------------------------|------------|--------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------|
| `@actions/http-client>undici`                         | `^8.14.0`  | GHSA-vxpw-j846-p89q, GHSA-rfgv-xxqx-mfg5, GHSA-xjj6-f33q-929c, GHSA-qrxm-fqhp-jwvm, GHSA-2m5v-pch6-74hx                      | `6.29.1`                                                                       |
| `@devframes/agentic>@modelcontextprotocol/client`     | `^2.4.0`   | GHSA-6qxp-vccf-f47h                                                                                                            | `2.4.0`                                                                        |
| `@devframes/agentic>@modelcontextprotocol/server`     | `^2.4.0`   | GHSA-f897-62hf-6gxq, GHSA-46jr-4wx8-v453, GHSA-jm63-cq47-j5jp                                                                  | `2.4.0`                                                                        |
| `@eslint/css-tree>source-map-js`                      | `^1.2.4`   | GHSA-68fv-2mgg-jv7q                                                                                                            | `1.2.2`                                                                        |
| `@semantic-release/github>undici`                     | `^8.14.0`  | GHSA-4cwx-7wf7-3272, GHSA-4w7w-5xrc-9h26, GHSA-hm92-r4w5-c3mj, GHSA-vmh5-mc38-953g, GHSA-w293-vg96-wgc3, GHSA-vxpw-j846-p89q, GHSA-rfgv-xxqx-mfg5 | `7.30.1`                                                                       |
| `@swc/cli>piscina`                                    | `^5.3.2`   | GHSA-67c8-pqhq-4rmx (critical), GHSA-x9g3-xrwr-cwfg (high)                                                                     | `4.9.4`                                                                        |
| `@xhmikosr/downloader>@xhmikosr/decompress`           | `^11.1.4`  | GHSA-mp2f-45pm-3cg9 (critical), GHSA-hrh2-vp3x-79xf (critical)                                                                 | `11.1.4`                                                                       |
| `conventional-changelog-writer`                       | `^9.3.0`   | n/a                                                                                                                            | direct `@semantic-release/release-notes-generator` reaches 15, which declares `^9` |
| `cosmiconfig@8>js-yaml`                               | `^5.5.0`   | GHSA-5p4m-2wfm-xmqj, GHSA-2883-xcg3-v3hh                                                                                       | `4.3.2`                                                                        |
| `cosmiconfig@9>js-yaml`                               | `^5.5.0`   | GHSA-5p4m-2wfm-xmqj, GHSA-2883-xcg3-v3hh                                                                                       | `4.3.2`                                                                        |
| `esbuild`                                             | `^0.28.2`  | GHSA-g7r4-m6w7-qqqr (low)                                                                                                      | `0.28.2`                                                                       |
| `magicast>source-map-js`                              | `^1.2.4`   | GHSA-68fv-2mgg-jv7q                                                                                                            | `1.2.2`                                                                        |
| `vitest>vite`                                         | `^8.4.0`   | GHSA-587h-7wmj-h5pm                                                                                                            | `8.1.6` (vitest declares `^6.4.0 \|\| ^7.0.0 \|\| ^8.0.0`; the lockfile's `^8.4.0` peer spec is override-rewritten) |

## Duplicate majors

A duplicate major is a package name resolved to more than one major in `pnpm-lock.yaml`, or a `0.x` package resolved to more than one incompatible minor line (the minor is the breaking axis before 1.0). The `0.x` entries are counted so `@jridgewell/gen-mapping` 0.3/0.4, `@oxc-project/types` 0.152/0.160, `@tokenizer/inflate` 0.4/0.6, `source-map` 0.6/0.7/0.8, `string-argv` 0.3/0.4 and `unicorn-magic` 0.1/0.3/0.4 stay visible. Duplicate copies are only merged when the parents' ranges are semver-compatible; a security override is never used to force a major jump outside the documented exceptions above. The production rows were derived with `pnpm list --prod --depth Infinity --json` and exclude optional peer edges (webpack, `debug`'s optional `supports-color`); the development inventory is the remainder of `pnpm-lock.yaml`. The inventory below was checked on 2026-12-02.

### Production closure

| Package               | Majors        | Owning upstream                                                                 | Exit condition                                                                 |
|-----------------------|---------------|---------------------------------------------------------------------------------|--------------------------------------------------------------------------------|
| `dotenv`              | 17 / 18       | `@sentry/node` → `@sentry/bundler-plugins` (17); `@nestjs/config` (18)          | Sentry plugins accept `dotenv 18`, or `@nestjs/config` moves to 17              |
| `fast-uri`            | 3 / 4         | `ajv` 8 (3); `@fastify/ajv-compiler` and `fast-json-stringify` via `fastify` (4) | `ajv` 8 accepts `fast-uri 4`, or the Fastify compiler stops pinning 4           |
| `path-to-regexp`      | 8 / 9         | `@nestjs/core` (8); `@fastify/middie` via `@nestjs/platform-fastify` (9)        | Nest core and `@fastify/middie` converge                                       |

These three are not overridden: the parents' ranges are not semver-compatible, and forcing one side would break a production dependency. They are re-checked when `@sentry`, `@nestjs/config`, `ajv`, `fastify` or the Nest/Fastify adapters change a major.

### Remaining tree

The 92 remaining duplicates are grouped by owning toolchain. Most do not ship in the production image; groups that mix a production copy with a development copy (notably `file-type`, `@tokenizer/inflate` and `@oxc-project/types`) state which copy ships. Each group states the reason and the condition that removes the old major.

#### Nest CLI, SWC and webpack build chain

`@babel/code-frame` (7/8), `@babel/helper-string-parser` (7/8), `@babel/helper-validator-identifier` (7/8), `@babel/parser` (7/8), `@babel/types` (7/8), `@jridgewell/gen-mapping` (0.3/0.4), `@oxc-project/types` (0.152/0.160), `@tokenizer/inflate` (0.4/0.6), `ajv` (6/8), `chokidar` (3/5), `file-type` (21/22), `glob-parent` (5/6), `js-tokens` (4/10), `json-schema-traverse` (0.4/1), `readdirp` (3/5), `source-map` (0.6/0.7/0.8).

Reason: Babel 8, ajv 8 and their parser/source-map utilities are pulled by the newer webpack/fork-ts-checker/Stryker line, while older Nest CLI and webpack plugins still pin Babel 7 and ajv 6. `file-type` 21 and `@tokenizer/inflate` 0.4 come from the `@xhmikosr/*` archive pipeline; `file-type` 22 and `@tokenizer/inflate` 0.6 come from `@nestjs/common`. `@oxc-project/types` 0.152 comes from the Sentry bundler plugin's `oxc-parser`, and 0.160 from `rolldown`/`tsdown`. Exit when `@nestjs/cli`, `fork-ts-checker-webpack-plugin`, `webpack`, `terser-webpack-plugin`, `@stryker-mutator/instrumenter`, `@nestjs/common`, the `@xhmikosr/*` downloader, `@sentry/bundler-plugins` and `rolldown`/`tsdown` all accept the newer majors.

#### semantic-release and commitlint release chain

`@octokit/openapi-types` (28/29), `@octokit/types` (17/18), `@semantic-release/release-notes-generator` (14/15), `@simple-libs/stream-utils` (1/2), `@sindresorhus/is` (4/7), `agent-base` (6/9), `cliui` (7/9), `conventional-changelog-angular` (8/9), `conventional-commits-filter` (5/6), `conventional-commits-parser` (6/7), `cosmiconfig` (8/9/10), `execa` (8/9/10), `figures` (2/6), `get-stream` (6/8/9), `global-directory` (4/5), `hosted-git-info` (7/9/10), `https-proxy-agent` (5/9), `human-signals` (5/8), `ini` (1/4/6), `is-plain-obj` (1/4), `is-stream` (3/4), `normalize-package-data` (6/8), `normalize-url` (8/9), `npm-run-path` (5/6), `onetime` (6/7), `parse-json` (4/5/8), `path-key` (3/4), `read-package-up` (11/12), `read-pkg` (9/10), `resolve-from` (4/5), `strip-final-newline` (3/4), `strip-json-comments` (2/5), `unicorn-magic` (0.1/0.3/0.4), `yargs` (16/18), `yargs-parser` (20/22).

Reason: semantic-release 26 and its beta plugin line coexist with the stable direct plugins; commitlint pins its own older major of the shared CLI utilities, and the Octokit, proxy-agent and `cosmiconfig` copies come from `@semantic-release/github` and the release tooling. The `read-pkg`/`execa` and Stryker lines pull `unicorn-magic`. Exit when semantic-release 26 leaves beta and the direct `@semantic-release/*` plugins resolve the same majors as its transitive graph.

#### ESLint and TypeScript toolchain

`balanced-match` (1/4), `brace-expansion` (2/5), `cjs-module-lexer` (1/2), `entities` (8/9), `eslint-visitor-keys` (3/4/5), `espree` (10/11), `find-up` (2/5), `get-tsconfig` (4/5), `hookified` (1/2), `ignore` (5/7), `locate-path` (2/6), `minimatch` (9/10/11), `p-limit` (1/3), `p-locate` (2/5), `parse5` (5/6/8), `path-exists` (3/4), `picomatch` (2/4), `typescript` (5/6).

Reason: ESLint 10, typescript-eslint 8, `eslint-plugin-unicorn` 80 and the Nest CLI lint chain each pin a different parser/tooling major; `@arethetypeswrong/core` pins the TypeScript 5.6 RC, and `entities`/`parse5` come from unicorn's HTML parsing. Exit when ESLint, typescript-eslint, `@nestjs/cli`, `@arethetypeswrong/core` and `eslint-plugin-unicorn` align.

#### CLI formatting utilities

`ansi-regex` (5/6), `ansi-styles` (3/4/5/6), `chalk` (2/4/5), `color-convert` (1/2), `commander` (6/8/9/14/15), `emoji-regex` (8/10), `escape-string-regexp` (1/2/4/5), `has-flag` (3/4), `isexe` (2/4), `string-argv` (0.3/0.4), `string-width` (4/7/8), `strip-ansi` (6/7), `supports-color` (5/7/11), `type-fest` (1/2/4/5), `wrap-ansi` (7/9).

Reason: a shared layer of formatting and CLI utilities pinned independently by Cucumber, Nest CLI, Stryker, ESLint, semantic-release, commitlint and lint-staged. No single upstream owns them; they are API-incompatible across majors and development-only. Exit when the owning CLIs converge on one major; there is no repository-side override.

#### Runtime adapters

`content-disposition` (2/3), `lru-cache` (10/11), `mime` (3/4).

Reason: Fastify, NestJS, semantic-release and the archive downloader pin different majors of the same adapter. `content-disposition` and `mime` have one production major and one development major; `lru-cache` is development-only. Exit when the owning packages align; do not force a major that the production closure does not need.

#### Test toolchain

`es-module-lexer` (2/3), `estree-walker` (2/3), `react-is` (18/19).

Reason: Vitest, Vite, Stryker, webpack and Babel each pin a different parser/instrumentation major. Exit when Vitest/Stryker/tsdown and the Babel instrumentation line converge.

#### Pino logging

`sonic-boom` (4/5), `split2` (1/4).

Reason: `pino` and `pino-pretty` pin different majors of their transport helpers. Exit when `pino-pretty` declares the same majors as `pino`.

## Re-check procedure

Before a dependency-review PR:

1. Run `pnpm audit --prod --audit-level=low` and `pnpm audit --audit-level=high`; both must exit 0.
2. Run `pnpm dedupe --check`; it must exit 0.
3. For an override whose parent lower bound has reached its exit threshold, remove the override, run `pnpm install`, then repeat both audit commands from step 1; both must still exit 0 before committing the removal and deleting its row above.
4. For a new duplicate major, add it to the matching group or create a group with a reason and exit condition. Do not add a dedupe override unless the parent ranges are semver-compatible.
