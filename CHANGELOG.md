# 🐐 Goat It API Versioning Changelog

## [1.29.0](https://github.com/antoinezanardi/goat-it-api/compare/v1.28.0...v1.29.0) (2026-12-15)

### 🚀 Features

* **config:** support optional MongoDB authentication ([#1668](https://github.com/antoinezanardi/goat-it-api/issues/1668)) ([c4ed28a](https://github.com/antoinezanardi/goat-it-api/commit/c4ed28a433643492862665e6ccf7f94eac2d6fdc))

### 🐛 Bug Fixes

* **release:** verify the prepared version before publishing ([#1625](https://github.com/antoinezanardi/goat-it-api/issues/1625)) ([b9ca07e](https://github.com/antoinezanardi/goat-it-api/commit/b9ca07e4631c3f853690de3d150ed5851ab2d94d))

### 📖 Docs

* align deployment guidance with goat-it-infra ([#1631](https://github.com/antoinezanardi/goat-it-api/issues/1631)) ([dcce054](https://github.com/antoinezanardi/goat-it-api/commit/dcce0540703ff8015a1b1e160b0d003f5b1d8de9))

### 🔁 CI

* **audit:** scope deprecation gate to the release path ([#1639](https://github.com/antoinezanardi/goat-it-api/issues/1639)) ([527ca01](https://github.com/antoinezanardi/goat-it-api/commit/527ca0114071ee0deef636718777f065f14305f9))

### 🧹 Chore

* **schemas:** update dependency tsdown to v0.23.10 ([#1652](https://github.com/antoinezanardi/goat-it-api/issues/1652)) ([246b774](https://github.com/antoinezanardi/goat-it-api/commit/246b774995b6e5a9fc8d16cf79094336016cac65))
* **schemas:** update dependency tsdown to v0.23.9 ([#1642](https://github.com/antoinezanardi/goat-it-api/issues/1642)) ([2280424](https://github.com/antoinezanardi/goat-it-api/commit/2280424f3497d407066068748b67648c26619837))
* sync release v1.28.0 from main ([#1623](https://github.com/antoinezanardi/goat-it-api/issues/1623)) ([f0d58f3](https://github.com/antoinezanardi/goat-it-api/commit/f0d58f3a0aea570f34af84618ac9f59570b46cd2))

### 📦 Upgraded Dependencies

**24 upgrades since v1.28.0:** 16 minor, 7 patch, 1 digest.

| Package | Change | Category | Type |
| :--- | :---: | :---: | :---: |
| `@nestjs/terminus` | `^12.2.0` → `^12.2.1` | runtime | patch |
| `@sentry/nestjs` | `^11.23.0` → `^11.27.0` | runtime | minor |
| `@changesets/cli` | `3.1.0` → `3.2.0` | dev | minor |
| `@stylistic/eslint-plugin` | `6.0.1` → `6.1.0` | dev | minor |
| `@types/node` | `26.6.11` → `26.6.12` | dev | patch |
| `@typescript-eslint/eslint-plugin` | `8.74.0` → `8.75.0` | dev | minor |
| `@typescript-eslint/parser` | `8.74.0` → `8.75.0` | dev | minor |
| `eslint` | `10.16.0` → `10.17.0` | dev | minor |
| `eslint-plugin-import-x` | `4.19.0` → `4.20.1` | dev | minor |
| `eslint-plugin-oxlint` | `1.96.0` → `1.97.0` | dev | minor |
| `lint-staged` | `17.6.3` → `17.7.0` | dev | minor |
| `oxlint` | `1.96.0` → `1.97.0` | dev | minor |
| `semantic-release` | `26.0.1` → `26.0.2` | dev | patch |
| `tsdown` | `0.23.8` → `0.23.10` | dev | patch |
| `@devframes/agentic>@modelcontextprotocol/client` | `^2.4.0` → `^2.5.0` | override | minor |
| `@devframes/agentic>@modelcontextprotocol/server` | `^2.4.0` → `^2.5.0` | override | minor |
| `cosmiconfig@8>js-yaml` | `^5.5.0` → `^5.6.0` | override | minor |
| `cosmiconfig@9>js-yaml` | `^5.5.0` → `^5.6.0` | override | minor |
| `vitest>vite` | `^8.4.1` → `^8.4.2` | override | patch |
| `node.js` | `26.14.0` → `26.15.0` | toolchain | minor |
| `pnpm` | `12.27.0` → `12.29.0` | toolchain | minor |
| `github/codeql-action` | `915412f` → `8195958` | action | digest |
| `sonarsource/sonarqube-scan-action` | `v8.5` → `v8.5.1` | action | patch |
| `mongo` | `9.0.8` → `9.0.9` | container | patch |

## [1.28.0](https://github.com/antoinezanardi/goat-it-api/compare/v1.27.2...v1.28.0) (2026-12-09)

### 🚀 Features

* **deploy:** publish the deploy summary in the app run ([#1618](https://github.com/antoinezanardi/goat-it-api/issues/1618)) ([1a2eb36](https://github.com/antoinezanardi/goat-it-api/commit/1a2eb3698c862b3c2e7cf569cef55daacf1325ee)), references [#1617](https://github.com/antoinezanardi/goat-it-api/issues/1617)
* **deploy:** record deployments and production incidents ([#1617](https://github.com/antoinezanardi/goat-it-api/issues/1617)) ([731cf12](https://github.com/antoinezanardi/goat-it-api/commit/731cf122c5b3d57fd6d489e0ec94f965d7d5b93b)), references [#44](https://github.com/antoinezanardi/goat-it-api/issues/44) [#1610](https://github.com/antoinezanardi/goat-it-api/issues/1610) [#1612](https://github.com/antoinezanardi/goat-it-api/issues/1612) [#1613](https://github.com/antoinezanardi/goat-it-api/issues/1613)

### 🐛 Bug Fixes

* **deploy:** harden deployment reporting ([#1620](https://github.com/antoinezanardi/goat-it-api/issues/1620)) ([e2b0dbb](https://github.com/antoinezanardi/goat-it-api/commit/e2b0dbbd1830bce4d9f80564153a9774af3987e2)), references [#1617](https://github.com/antoinezanardi/goat-it-api/issues/1617)
* **deploy:** harden deployment reporting edge cases ([ba0ae41](https://github.com/antoinezanardi/goat-it-api/commit/ba0ae411dfa9cdd20ac3df9bcbb007e2ee5528de))
* **deploy:** show the failed digest on rollback records ([26dc352](https://github.com/antoinezanardi/goat-it-api/commit/26dc3524667928576a8e0538f33d1ed74459376d))
* **release:** deduplicate merge-commit changelog entries ([#1621](https://github.com/antoinezanardi/goat-it-api/issues/1621)) ([4c4104b](https://github.com/antoinezanardi/goat-it-api/commit/4c4104bb87d3eed2963970040f148baba3ffd401))

### 🔁 CI

* **deploy:** raise the deploy job timeout to 30 minutes ([977cd0c](https://github.com/antoinezanardi/goat-it-api/commit/977cd0c2d421194056bcd424f5cca195af18fdf8))

### 🧹 Chore

* sync release v1.27.2 from main ([#1615](https://github.com/antoinezanardi/goat-it-api/issues/1615)) ([04500e7](https://github.com/antoinezanardi/goat-it-api/commit/04500e70141d9b779e51e985cd8881a1c24c45eb))

### 📦 Upgraded Dependencies

**1 upgrade since v1.27.2:** 1 minor.

| Package | Change | Category | Type |
| :--- | :---: | :---: | :---: |
| `pnpm` | `12.26.0` → `12.27.0` | toolchain | minor |

## [1.27.2](https://github.com/antoinezanardi/goat-it-api/compare/v1.27.1...v1.27.2) (2026-12-08)

### 📖 Docs

* **operations:** document automatic rollback ([#1408](https://github.com/antoinezanardi/goat-it-api/issues/1408)) ([#1608](https://github.com/antoinezanardi/goat-it-api/issues/1608)) ([c31562c](https://github.com/antoinezanardi/goat-it-api/commit/c31562cfd54cf133eb78adcef791da968d9b4eda))

### 🔁 CI

* **shepherd:** mint the broker token with the GitHub App ([#1610](https://github.com/antoinezanardi/goat-it-api/issues/1610)) ([26e718a](https://github.com/antoinezanardi/goat-it-api/commit/26e718a03fe5d9be3ff2da3da8dac118d10817ba))
* **shepherd:** use the client-id input for the app token ([#1613](https://github.com/antoinezanardi/goat-it-api/issues/1613)) ([0916dd8](https://github.com/antoinezanardi/goat-it-api/commit/0916dd8d56902ba56a26948b138fd6fc1984cef4))
* **shepherd:** use the GitHub App for the release token ([#1612](https://github.com/antoinezanardi/goat-it-api/issues/1612)) ([8a12e8e](https://github.com/antoinezanardi/goat-it-api/commit/8a12e8e8bd006970e62ccbf1751ca2861d904647)), references [#1607](https://github.com/antoinezanardi/goat-it-api/issues/1607)

### 🧹 Chore

* sync release v1.27.1 from main ([#1606](https://github.com/antoinezanardi/goat-it-api/issues/1606)) ([8ca65c1](https://github.com/antoinezanardi/goat-it-api/commit/8ca65c1d6164bd309cef1625179db03e18f682a1))

## [1.27.1](https://github.com/antoinezanardi/goat-it-api/compare/v1.27.0...v1.27.1) (2026-12-08)

### 🐛 Bug Fixes

* **deploy:** retry transient broker run lookup failures ([#1604](https://github.com/antoinezanardi/goat-it-api/issues/1604)) ([343cd13](https://github.com/antoinezanardi/goat-it-api/commit/343cd13ead093ff8e2387c58d0bb60675836faa3))

### 🔁 CI

* **deploy:** dispatch the central service deploy broker ([#1603](https://github.com/antoinezanardi/goat-it-api/issues/1603)) ([19497d9](https://github.com/antoinezanardi/goat-it-api/commit/19497d9b2732d082344ecbdaf863af5edf1e29aa))

### 🧹 Chore

* sync release v1.27.0 from main ([#1599](https://github.com/antoinezanardi/goat-it-api/issues/1599)) ([10921ad](https://github.com/antoinezanardi/goat-it-api/commit/10921addbb93fca2e2a60170a50edb510c2aeaee))

### 📦 Upgraded Dependencies

**2 upgrades since v1.27.0:** 1 patch, 1 digest.

| Package | Change | Category | Type |
| :--- | :---: | :---: | :---: |
| `@swc/core` | `1.16.22` → `1.16.30` | dev | patch |
| `node.js` | `0b8e30c` → `454d0b0` | toolchain | digest |

## [1.27.0](https://github.com/antoinezanardi/goat-it-api/compare/v1.26.0...v1.27.0) (2026-12-07)

### 🚀 Features

* **api:** declare the API-key scheme and pin the OpenAPI contract ([#1538](https://github.com/antoinezanardi/goat-it-api/issues/1538)) ([9f57059](https://github.com/antoinezanardi/goat-it-api/commit/9f570595a50c49e610eb8039626658cc4249d6f0)), closes [#1353](https://github.com/antoinezanardi/goat-it-api/issues/1353) [#1354](https://github.com/antoinezanardi/goat-it-api/issues/1354) [#1389](https://github.com/antoinezanardi/goat-it-api/issues/1389) [#1413](https://github.com/antoinezanardi/goat-it-api/issues/1413)
* **migrations:** add versioned MongoDB migration pipeline ([#1571](https://github.com/antoinezanardi/goat-it-api/issues/1571)) ([a790c60](https://github.com/antoinezanardi/goat-it-api/commit/a790c60de45496c07ff177396b384fe7408d80e8)), closes [#1412](https://github.com/antoinezanardi/goat-it-api/issues/1412)
* **observability:** measure capacity and define numeric SLOs ([#1585](https://github.com/antoinezanardi/goat-it-api/issues/1585)) ([5fad416](https://github.com/antoinezanardi/goat-it-api/commit/5fad416b08e82b8bdcb81e88b7609b5925c15911))
* **release:** derive upgraded dependencies from manifest diffs ([#1542](https://github.com/antoinezanardi/goat-it-api/issues/1542)) ([21cfe44](https://github.com/antoinezanardi/goat-it-api/commit/21cfe44e2dae399451acc176a43c4ff526f5b459))
* **schemas:** add runtime string-union type guards ([#1565](https://github.com/antoinezanardi/goat-it-api/issues/1565)) ([5ccebae](https://github.com/antoinezanardi/goat-it-api/commit/5ccebaeb8e1d7718413101fc55205cedc940cbe7))
* **schemas:** automate release and enforce size budgets ([#1558](https://github.com/antoinezanardi/goat-it-api/issues/1558)) ([119016d](https://github.com/antoinezanardi/goat-it-api/commit/119016df3902d1d8566c43054a5ff54e3a9ae9d9)), closes [#1491](https://github.com/antoinezanardi/goat-it-api/issues/1491) [#1494](https://github.com/antoinezanardi/goat-it-api/issues/1494), references [#1491](https://github.com/antoinezanardi/goat-it-api/issues/1491)

### 🐛 Bug Fixes

* **api:** bound public list limits and cover transport-level failures ([#1544](https://github.com/antoinezanardi/goat-it-api/issues/1544)) ([16d982c](https://github.com/antoinezanardi/goat-it-api/commit/16d982cfa541914c9958b95b1473000ae2437121)), closes [#1525](https://github.com/antoinezanardi/goat-it-api/issues/1525) [#1428](https://github.com/antoinezanardi/goat-it-api/issues/1428) [#1526](https://github.com/antoinezanardi/goat-it-api/issues/1526), references [#1543](https://github.com/antoinezanardi/goat-it-api/issues/1543)
* **api:** ignore empty PATCH content, enforce array bounds, gate Swagger and drop plaintext keys ([#1541](https://github.com/antoinezanardi/goat-it-api/issues/1541)) ([3057787](https://github.com/antoinezanardi/goat-it-api/commit/30577874ddbeda180f1ca36e9487e5e1d14f0bd1)), closes [#1513](https://github.com/antoinezanardi/goat-it-api/issues/1513) [#1512](https://github.com/antoinezanardi/goat-it-api/issues/1512) [#1509](https://github.com/antoinezanardi/goat-it-api/issues/1509) [#1508](https://github.com/antoinezanardi/goat-it-api/issues/1508)
* **ci:** skip coderabbit reviews on release automation pull requests ([#1537](https://github.com/antoinezanardi/goat-it-api/issues/1537)) ([0b80e28](https://github.com/antoinezanardi/goat-it-api/commit/0b80e2843f1202f4a72dd435d135df0ce2a0d402))
* **schemas:** enforce the tarball changeset from the pull request base ([#1563](https://github.com/antoinezanardi/goat-it-api/issues/1563)) ([442bafd](https://github.com/antoinezanardi/goat-it-api/commit/442bafd21ca61aebfba3213dfb5cea0bdd809835)), closes [#1562](https://github.com/antoinezanardi/goat-it-api/issues/1562)

### 📖 Docs

* align operations, security and dependency guides with the infra repository ([#1546](https://github.com/antoinezanardi/goat-it-api/issues/1546)) ([3c7eb4d](https://github.com/antoinezanardi/goat-it-api/commit/3c7eb4d9dfb27946eb9f19267e6074bea4cd9dd2)), closes [#1396](https://github.com/antoinezanardi/goat-it-api/issues/1396) [#1345](https://github.com/antoinezanardi/goat-it-api/issues/1345) [#1405](https://github.com/antoinezanardi/goat-it-api/issues/1405) [#1511](https://github.com/antoinezanardi/goat-it-api/issues/1511) [#1342](https://github.com/antoinezanardi/goat-it-api/issues/1342) [#1323](https://github.com/antoinezanardi/goat-it-api/issues/1323) [#1324](https://github.com/antoinezanardi/goat-it-api/issues/1324) [#1504](https://github.com/antoinezanardi/goat-it-api/issues/1504) [#1376](https://github.com/antoinezanardi/goat-it-api/issues/1376)

### 🔩 Refactor

* **architecture:** enforce one spec-bearing unit per folder ([#1545](https://github.com/antoinezanardi/goat-it-api/issues/1545)) ([8f50d4f](https://github.com/antoinezanardi/goat-it-api/commit/8f50d4f0cdc2bfca1ccf90d8d0bfc9235807306d))
* **tests:** move question-theme acceptance assets to their own context folder ([#1579](https://github.com/antoinezanardi/goat-it-api/issues/1579)) ([3cd70fd](https://github.com/antoinezanardi/goat-it-api/commit/3cd70fdbf3591871c1218fe6abebac19a9929044))

### ⚡️ Performance

* **capacity:** isolate every endpoint sweep in the capacity harness ([#1597](https://github.com/antoinezanardi/goat-it-api/issues/1597)) ([6eeb60f](https://github.com/antoinezanardi/goat-it-api/commit/6eeb60f8bddfa4c0ca36bd79a56b2d4f965cb3f4))
* **question:** paginate before resolving question themes ([#1594](https://github.com/antoinezanardi/goat-it-api/issues/1594)) ([51beb8a](https://github.com/antoinezanardi/goat-it-api/commit/51beb8acfba12517741b8ecda14dc2c42b5a554c))

### ✅ Tests

* **acceptance:** cover health 503 and assignment races  ([#1577](https://github.com/antoinezanardi/goat-it-api/issues/1577)) ([83ef46e](https://github.com/antoinezanardi/goat-it-api/commit/83ef46ebdb08f66aa7fd32c2bd032d5656ea1021)), closes [#1346](https://github.com/antoinezanardi/goat-it-api/issues/1346)
* **acceptance:** send oversized bodies over raw http to avoid EPIPE flake ([#1564](https://github.com/antoinezanardi/goat-it-api/issues/1564)) ([83cede2](https://github.com/antoinezanardi/goat-it-api/commit/83cede2bbb874943506070d12f9e406f29a7b6fc)), closes [#1561](https://github.com/antoinezanardi/goat-it-api/issues/1561)
* **unit:** align spec files with unit test conventions ([#1582](https://github.com/antoinezanardi/goat-it-api/issues/1582)) ([5bd08c6](https://github.com/antoinezanardi/goat-it-api/commit/5bd08c661386e75af8e3d4c52123a1ddefa115c5))

### 🧹 Chore

* **agents:** tighten agent permissions and document privacy data-subject requests ([#1540](https://github.com/antoinezanardi/goat-it-api/issues/1540)) ([a3c002c](https://github.com/antoinezanardi/goat-it-api/commit/a3c002ccc50e8db90504a0cb83969d3a2a60ba5c)), closes [#1536](https://github.com/antoinezanardi/goat-it-api/issues/1536) [#1520](https://github.com/antoinezanardi/goat-it-api/issues/1520) [#1367](https://github.com/antoinezanardi/goat-it-api/issues/1367) [#1395](https://github.com/antoinezanardi/goat-it-api/issues/1395)
* **eslint:** cover all import-x/unicorn rules and upgrade [@stylistic](https://github.com/stylistic) to v6 ([#1553](https://github.com/antoinezanardi/goat-it-api/issues/1553)) ([bcad196](https://github.com/antoinezanardi/goat-it-api/commit/bcad1969f434ba84000b1943cfd86c02c99a4eff))
* **goat-audit:** apply low-risk audit findings ([#1529](https://github.com/antoinezanardi/goat-it-api/issues/1529)) ([554eef1](https://github.com/antoinezanardi/goat-it-api/commit/554eef188f15fb5ce57dbbbde5d81485831854dc)), closes [#1492](https://github.com/antoinezanardi/goat-it-api/issues/1492) [#1505](https://github.com/antoinezanardi/goat-it-api/issues/1505) [#1506](https://github.com/antoinezanardi/goat-it-api/issues/1506) [#1507](https://github.com/antoinezanardi/goat-it-api/issues/1507) [#1510](https://github.com/antoinezanardi/goat-it-api/issues/1510) [#1514](https://github.com/antoinezanardi/goat-it-api/issues/1514) [#1516](https://github.com/antoinezanardi/goat-it-api/issues/1516) [#1517](https://github.com/antoinezanardi/goat-it-api/issues/1517) [#1518](https://github.com/antoinezanardi/goat-it-api/issues/1518) [#1519](https://github.com/antoinezanardi/goat-it-api/issues/1519) [#1521](https://github.com/antoinezanardi/goat-it-api/issues/1521) [#1522](https://github.com/antoinezanardi/goat-it-api/issues/1522) [#1524](https://github.com/antoinezanardi/goat-it-api/issues/1524)
* **goat-audit:** refine the audit command protocol ([#1528](https://github.com/antoinezanardi/goat-it-api/issues/1528)) ([f20eb7c](https://github.com/antoinezanardi/goat-it-api/commit/f20eb7c2cce5500d63b8b0d9d90b4772d2776b11))
* harden agent memory, pnpm supply chain and release dispatch ([#1555](https://github.com/antoinezanardi/goat-it-api/issues/1555)) ([50d839a](https://github.com/antoinezanardi/goat-it-api/commit/50d839ab0f5264e7ec1c99eb5f99f13f48a9111f)), closes [#1481](https://github.com/antoinezanardi/goat-it-api/issues/1481) [#1493](https://github.com/antoinezanardi/goat-it-api/issues/1493) [#1496](https://github.com/antoinezanardi/goat-it-api/issues/1496)
* merge main into develop ([a8d20ed](https://github.com/antoinezanardi/goat-it-api/commit/a8d20edd8c74c41c1dc930605d7401bb7cbb5589))
* merge main into develop after v1.26.0 ([ada6169](https://github.com/antoinezanardi/goat-it-api/commit/ada6169374aeb14709008e72dc690bfc16983af9))
* merge main into develop after v1.26.0 ([#1502](https://github.com/antoinezanardi/goat-it-api/issues/1502)) ([f12d279](https://github.com/antoinezanardi/goat-it-api/commit/f12d2790613f734652b79f9bf86c0619b98865c9))
* **repo:** hide the Stryker incremental state in pull request diffs ([#1578](https://github.com/antoinezanardi/goat-it-api/issues/1578)) ([31fcea9](https://github.com/antoinezanardi/goat-it-api/commit/31fcea934d45689b610fa739c9732b9103235f4b))
* **scripts:** reorganize and guard repository scripts ([#1583](https://github.com/antoinezanardi/goat-it-api/issues/1583)) ([f47e2e9](https://github.com/antoinezanardi/goat-it-api/commit/f47e2e94a05165aa3fa78d99f0ed4c85f998379e))
* sync release v1.26.0 from main ([#1500](https://github.com/antoinezanardi/goat-it-api/issues/1500)) ([4bef57b](https://github.com/antoinezanardi/goat-it-api/commit/4bef57b735fdc12cc9799ce26738a66d21581eeb))

### 📦 Upgraded Dependencies

**25 upgrades since v1.26.0:** 1 major, 16 minor, 7 patch, 1 digest.

| Package | Change | Category | Type |
| :--- | :---: | :---: | :---: |
| `@sentry/nestjs` | `^11.19.0` → `^11.23.0` | runtime | minor |
| `axios` | `^1.21.1` → `^1.22.0` | runtime | minor |
| `mongoose` | `^9.13.1` → `^9.13.2` | runtime | patch |
| `radashi` | `^13.1.1` → `^13.1.2` | runtime | patch |
| `@commitlint/config-conventional` | `^21.2.4` → `21.3.0` | dev | minor |
| `@stylistic/eslint-plugin` | `^5.10.0` → `6.0.1` | dev | major |
| `commitlint` | `^21.2.4` → `21.3.0` | dev | minor |
| `eslint` | `^10.15.0` → `10.16.0` | dev | minor |
| `eslint-import-resolver-typescript` | `^4.4.5` → `4.4.6` | dev | patch |
| `eslint-plugin-import-x` | `^4.18.1` → `4.19.0` | dev | minor |
| `eslint-plugin-oxlint` | `1.95.0` → `1.96.0` | dev | minor |
| `lint-staged` | `^17.6.2` → `17.6.3` | dev | patch |
| `oxlint` | `^1.95.0` → `1.96.0` | dev | minor |
| `oxlint-tsgolint` | `^7.0.2008` → `7.0.2009` | dev | patch |
| `tsdown` | `^0.23.7` → `0.23.8` | dev | patch |
| `@actions/http-client>undici` | `^8.13.1` → `^8.14.1` | override | minor |
| `@eslint/css-tree>source-map-js` | `^1.2.4` → `^1.3.0` | override | minor |
| `@semantic-release/github>undici` | `^8.13.1` → `^8.14.1` | override | minor |
| `@swc/cli>piscina` | `^5.3.2` → `^5.4.0` | override | minor |
| `magicast>source-map-js` | `^1.2.4` → `^1.3.0` | override | minor |
| `vitest>vite` | `^8.4.0` → `^8.4.1` | override | patch |
| `node.js` | `26.13.1` → `26.14.0` | toolchain | minor |
| `pnpm` | `12.23.0` → `12.26.0` | toolchain | minor |
| `actions/setup-node` | `949feb2` → `8fccf15` | action | digest |
| `raven-actions/actionlint` | `v2.2.0` → `v2.3.0` | action | minor |

## [1.26.0](https://github.com/antoinezanardi/goat-it-api/compare/v1.25.0...v1.26.0) (2026-11-27)

### 🚀 Features

* **agents:** sync the OpenCode agent definitions with goat-it-web-game ([#1310](https://github.com/antoinezanardi/goat-it-api/issues/1310)) ([fec76f6](https://github.com/antoinezanardi/goat-it-api/commit/fec76f6866a4359f7de6951b5fe1d3f31008f49b))
* **goat-audit:** port the GOAT audit skill, agent and command ([#1282](https://github.com/antoinezanardi/goat-it-api/issues/1282)) ([4f0b13a](https://github.com/antoinezanardi/goat-it-api/commit/4f0b13a19b51fcd891e083748ff37b63ea24f9bb))
* harden CI supply chain and health probes ([#1274](https://github.com/antoinezanardi/goat-it-api/issues/1274)) ([51db95c](https://github.com/antoinezanardi/goat-it-api/commit/51db95c921c2d96170a0c6cf1b4cec27b8be1c29))
* **logging:** harden request logs and emit structured security events ([#1462](https://github.com/antoinezanardi/goat-it-api/issues/1462)) ([848372f](https://github.com/antoinezanardi/goat-it-api/commit/848372f29f86ab3a1856afc91d3d0b41f780e47f)), closes [#1326](https://github.com/antoinezanardi/goat-it-api/issues/1326) [#1332](https://github.com/antoinezanardi/goat-it-api/issues/1332) [#1333](https://github.com/antoinezanardi/goat-it-api/issues/1333) [#1343](https://github.com/antoinezanardi/goat-it-api/issues/1343) [#1344](https://github.com/antoinezanardi/goat-it-api/issues/1344)
* **observability:** add Sentry error tracking for 500s and crashes ([#1447](https://github.com/antoinezanardi/goat-it-api/issues/1447)) ([4549439](https://github.com/antoinezanardi/goat-it-api/commit/454943951734a0dc2e011acfd6b311962a7c39ca))
* **security:** apply security headers and a no-store cache policy ([#1430](https://github.com/antoinezanardi/goat-it-api/issues/1430)) ([7035018](https://github.com/antoinezanardi/goat-it-api/commit/70350184f51a0b6bfebae89ce2103facb3b9d23a))
* **security:** bound request body and lifecycle durations ([#1425](https://github.com/antoinezanardi/goat-it-api/issues/1425)) ([44cdf36](https://github.com/antoinezanardi/goat-it-api/commit/44cdf36840c5a8a14857b42a52e40ab6fb5953ae))
* **security:** rate-limit every business route per client ([#1437](https://github.com/antoinezanardi/goat-it-api/issues/1437)) ([2355a42](https://github.com/antoinezanardi/goat-it-api/commit/2355a427b08c3e44156bf289cb30ac29777f6435))
* **server:** trust the configured proxy peer and expose a per-request ID ([#1442](https://github.com/antoinezanardi/goat-it-api/issues/1442)) ([a105d9b](https://github.com/antoinezanardi/goat-it-api/commit/a105d9b945122cd4fcb39c3374c67ea214d0aad5))

### 🐛 Bug Fixes

* **api:** enforce the response contract and harden request parsing ([#1461](https://github.com/antoinezanardi/goat-it-api/issues/1461)) ([5683eba](https://github.com/antoinezanardi/goat-it-api/commit/5683eba05bbaa3c3ef71d162b39b8adaad74d9be)), closes [#1352](https://github.com/antoinezanardi/goat-it-api/issues/1352) [#1381](https://github.com/antoinezanardi/goat-it-api/issues/1381) [#1360](https://github.com/antoinezanardi/goat-it-api/issues/1360) [#1350](https://github.com/antoinezanardi/goat-it-api/issues/1350)
* **ci:** enforce ruleset governance and prepare releases on develop ([#1495](https://github.com/antoinezanardi/goat-it-api/issues/1495)) ([159bc2f](https://github.com/antoinezanardi/goat-it-api/commit/159bc2f700fc526b39bad0886bdec32d2cf0fd7b)), closes [#1319](https://github.com/antoinezanardi/goat-it-api/issues/1319) [#1320](https://github.com/antoinezanardi/goat-it-api/issues/1320)
* harden api keys, bound docs health check and reset acceptance volume ([#1313](https://github.com/antoinezanardi/goat-it-api/issues/1313)) ([e098ca3](https://github.com/antoinezanardi/goat-it-api/commit/e098ca38906d277e6762e1f279d9adf12e4a3179))
* **question:** enforce author gameId and http(s) source URLs, fail fast on DB outage ([#1487](https://github.com/antoinezanardi/goat-it-api/issues/1487)) ([9f76902](https://github.com/antoinezanardi/goat-it-api/commit/9f76902dab847edbe459c7979cd07d2ad04f9696)), closes [#1356](https://github.com/antoinezanardi/goat-it-api/issues/1356) [#1331](https://github.com/antoinezanardi/goat-it-api/issues/1331) [#1325](https://github.com/antoinezanardi/goat-it-api/issues/1325), references [#1358](https://github.com/antoinezanardi/goat-it-api/issues/1358) [#1412](https://github.com/antoinezanardi/goat-it-api/issues/1412)
* **release:** load semantic-release config from the repository root ([#1440](https://github.com/antoinezanardi/goat-it-api/issues/1440)) ([b116c16](https://github.com/antoinezanardi/goat-it-api/commit/b116c1696c362559ef18edb3d91257b06a9c0994))
* **security:** harden container build and env-file handling ([#1466](https://github.com/antoinezanardi/goat-it-api/issues/1466)) ([0982c8f](https://github.com/antoinezanardi/goat-it-api/commit/0982c8f79f8cc2652969d00ed6365aa1056a2176)), closes [#1444](https://github.com/antoinezanardi/goat-it-api/issues/1444) [#1322](https://github.com/antoinezanardi/goat-it-api/issues/1322) [#1341](https://github.com/antoinezanardi/goat-it-api/issues/1341) [#1386](https://github.com/antoinezanardi/goat-it-api/issues/1386) [#1317](https://github.com/antoinezanardi/goat-it-api/issues/1317) [#1388](https://github.com/antoinezanardi/goat-it-api/issues/1388)

### 📖 Docs

* **architecture:** record decisions and enforce boundaries ([#1269](https://github.com/antoinezanardi/goat-it-api/issues/1269)) ([3a17a94](https://github.com/antoinezanardi/goat-it-api/commit/3a17a9470f2038091d211154734bddcfa7bfa149))
* canonical architecture guide ([#1266](https://github.com/antoinezanardi/goat-it-api/issues/1266)) ([6fe6676](https://github.com/antoinezanardi/goat-it-api/commit/6fe6676c4ce8a33368a62e6c6c4358c67e99b6a4))
* **goat-audit:** harden the audit command and skill from the first full run ([#1414](https://github.com/antoinezanardi/goat-it-api/issues/1414)) ([eac409e](https://github.com/antoinezanardi/goat-it-api/commit/eac409e4e07b13c9a229359bb84045bf1e1461f3))
* **jsdoc:** add the JSDoc guide and align agent instructions ([#1311](https://github.com/antoinezanardi/goat-it-api/issues/1311)) ([9a1d1a2](https://github.com/antoinezanardi/goat-it-api/commit/9a1d1a29f2fb9cee8e3ce901bb393a91b5a2298b))
* **onboarding:** align contributor guides with the repository ([#1482](https://github.com/antoinezanardi/goat-it-api/issues/1482)) ([711496d](https://github.com/antoinezanardi/goat-it-api/commit/711496d0741f9a8a68b4f26c5926a8f16d0fb110)), closes [#1329](https://github.com/antoinezanardi/goat-it-api/issues/1329) [#1369](https://github.com/antoinezanardi/goat-it-api/issues/1369) [#1370](https://github.com/antoinezanardi/goat-it-api/issues/1370) [#1371](https://github.com/antoinezanardi/goat-it-api/issues/1371) [#1373](https://github.com/antoinezanardi/goat-it-api/issues/1373) [#1374](https://github.com/antoinezanardi/goat-it-api/issues/1374) [#1375](https://github.com/antoinezanardi/goat-it-api/issues/1375) [#1397](https://github.com/antoinezanardi/goat-it-api/issues/1397)

### 🔩 Refactor

* **architecture:** tighten contracts, providers and folder conventions ([#1278](https://github.com/antoinezanardi/goat-it-api/issues/1278)) ([804a717](https://github.com/antoinezanardi/goat-it-api/commit/804a717d54b6703239a265dbc18612bee4159136))
* **contracts:** harden persistence contracts, DTO shape probes and auth wiring ([#1478](https://github.com/antoinezanardi/goat-it-api/issues/1478)) ([4a431c2](https://github.com/antoinezanardi/goat-it-api/commit/4a431c2db817908af50cded41974c84f60daea48)), closes [#1327](https://github.com/antoinezanardi/goat-it-api/issues/1327) [#1351](https://github.com/antoinezanardi/goat-it-api/issues/1351) [#1355](https://github.com/antoinezanardi/goat-it-api/issues/1355) [#1357](https://github.com/antoinezanardi/goat-it-api/issues/1357) [#1359](https://github.com/antoinezanardi/goat-it-api/issues/1359) [#1366](https://github.com/antoinezanardi/goat-it-api/issues/1366)
* **persistence:** make theme assignment writes atomic conditional updates ([#1453](https://github.com/antoinezanardi/goat-it-api/issues/1453)) ([adf8c6e](https://github.com/antoinezanardi/goat-it-api/commit/adf8c6e7bf675a30d563413690655e0a8076ecf5))

### ⚡️ Performance

* **lint:** stop running import-x rules oxlint already covers ([#1422](https://github.com/antoinezanardi/goat-it-api/issues/1422)) ([6bf8c98](https://github.com/antoinezanardi/goat-it-api/commit/6bf8c989f6111ddc8a2c777ae33c46e52bf994e3))

### 🔁 CI

* **workflows:** harden workflows and dependency monitoring ([#1455](https://github.com/antoinezanardi/goat-it-api/issues/1455)) ([efbccf3](https://github.com/antoinezanardi/goat-it-api/commit/efbccf3b38bca8923dfaef2cd10fd27cc474ac61)), closes [#1384](https://github.com/antoinezanardi/goat-it-api/issues/1384) [#1385](https://github.com/antoinezanardi/goat-it-api/issues/1385) [#1340](https://github.com/antoinezanardi/goat-it-api/issues/1340) [#1318](https://github.com/antoinezanardi/goat-it-api/issues/1318) [#1339](https://github.com/antoinezanardi/goat-it-api/issues/1339) [#1387](https://github.com/antoinezanardi/goat-it-api/issues/1387) [#1337](https://github.com/antoinezanardi/goat-it-api/issues/1337) [#1316](https://github.com/antoinezanardi/goat-it-api/issues/1316) [#1315](https://github.com/antoinezanardi/goat-it-api/issues/1315) [#1336](https://github.com/antoinezanardi/goat-it-api/issues/1336) [#1334](https://github.com/antoinezanardi/goat-it-api/issues/1334)

### 🧹 Chore

* **lint:** close the lint and test-hygiene findings ([#1471](https://github.com/antoinezanardi/goat-it-api/issues/1471)) ([c508433](https://github.com/antoinezanardi/goat-it-api/commit/c508433c1fee2a5f073ecd0594cdf6f0036642a8)), closes [#1328](https://github.com/antoinezanardi/goat-it-api/issues/1328) [#1361](https://github.com/antoinezanardi/goat-it-api/issues/1361) [#1363](https://github.com/antoinezanardi/goat-it-api/issues/1363) [#1364](https://github.com/antoinezanardi/goat-it-api/issues/1364) [#1365](https://github.com/antoinezanardi/goat-it-api/issues/1365) [#1390](https://github.com/antoinezanardi/goat-it-api/issues/1390) [#1391](https://github.com/antoinezanardi/goat-it-api/issues/1391) [#1392](https://github.com/antoinezanardi/goat-it-api/issues/1392) [#1393](https://github.com/antoinezanardi/goat-it-api/issues/1393) [#1394](https://github.com/antoinezanardi/goat-it-api/issues/1394)
* **repo:** adopt repository hygiene and include module coverage ([#1272](https://github.com/antoinezanardi/goat-it-api/issues/1272)) ([77c430e](https://github.com/antoinezanardi/goat-it-api/commit/77c430e8dff88631ab6031c46864b2ec1803bcfa))
* sync release v1.25.0 from main ([0456e35](https://github.com/antoinezanardi/goat-it-api/commit/0456e35f339738e0f38d5feb727e1a50f2ea4422))
* **tooling:** harden agent permissions and repository configuration ([#1469](https://github.com/antoinezanardi/goat-it-api/issues/1469)) ([2258e9f](https://github.com/antoinezanardi/goat-it-api/commit/2258e9f07a58990aca07555eeae4d8b594ac0080)), closes [#1330](https://github.com/antoinezanardi/goat-it-api/issues/1330) [#1377](https://github.com/antoinezanardi/goat-it-api/issues/1377) [#1378](https://github.com/antoinezanardi/goat-it-api/issues/1378) [#1379](https://github.com/antoinezanardi/goat-it-api/issues/1379) [#1398](https://github.com/antoinezanardi/goat-it-api/issues/1398) [#1399](https://github.com/antoinezanardi/goat-it-api/issues/1399) [#1400](https://github.com/antoinezanardi/goat-it-api/issues/1400) [#1401](https://github.com/antoinezanardi/goat-it-api/issues/1401) [#1402](https://github.com/antoinezanardi/goat-it-api/issues/1402)

### 📦 Upgraded Dependencies

| Package | Version |
| :--- | :---: |
| `@fastify/static` | `v11` |
| `@nestjs/axios` | `^12.0.2` |
| `@nestjs/mongoose` | `^12.0.2` |
| `@nestjs/serve-static` | `^12.1.1` |
| `@nestjs/swagger` | `^12.1.3` |
| `@sentry/nestjs` | `^11.19.0` |
| `axios` | `^1.21.1` |
| `fastify` | `^5.12.8` |
| `mongoose` | `^9.13.1` |
| `nestjs-pino` | `^5.3.2` |
| `nestjs-zod` | `^5.6.0` |
| `radashi` | `v13` |
| `type-fest` | `v6` |
| `nest monorepo` | `^12.6.2` |
| `pin vulnerable transitives and gate the full dependency tree` |  |
| `commitlint monorepo` | `^21.2.4` |
| `@actions/http-client>undici to v8 [security]` |  |
| `@nestjs/cli` | `^12.0.13` |
| `@semantic-release/github>undici` | `v8` |
| `@semantic-release/npm` | `^13.2.0` |
| `@swc/cli` | `^0.8.2` |
| `@swc/cli>piscina` | `v5` |
| `@swc/core` | `^1.16.22` |
| `@types/node` | `^26.6.11` |
| `@vitest/eslint-plugin` | `^1.6.28` |
| `cosmiconfig@8>js-yaml` | `v5` |
| `cosmiconfig@9>js-yaml` | `v5` |
| `dotenv` | `^18.0.9` |
| `eslint` | `^10.15.0` |
| `eslint-plugin-import-x` | `^4.18.1` |
| `eslint-plugin-unicorn` | `v80` |
| `lint-staged` | `^17.6.2` |
| `oxlint` | `^1.91.0` |
| `oxlint-tsgolint` | `^7.0.2008` |
| `rimraf` | `^6.1.4` |
| `semantic-release` | `v26` |
| `tsc-alias` | `^1.9.9` |
| `tsdown` | `^0.23.7` |
| `vitest>vite` | `^8.4.0` |
| `docker/login-action digest` | `8aa5831` |
| `github/codeql-action digest` | `915412f` |
| `mongo docker tag` | `v9.0.8` |
| `node.js` | `>=26.13.0` |
| `oxlint monorepo` | `v1.95.0` |
| `pnpm` | `v12.23.0` |
| `pnpm/action-setup digest` | `73e4699` |
| `sonarsource/sonarqube-scan-action action` | `v8.5` |
| `sonarsource/sonarqube-scan-action digest` | `70bad23` |
| `stryker-js monorepo` | `^10.1.1` |
| `typescript-eslint monorepo` | `^8.74.0` |
| `vitest monorepo` | `v5` |

## [1.25.0](https://github.com/antoinezanardi/goat-it-api/compare/v1.24.1...v1.25.0) (2026-10-16)

### 🚀 Features

* **question:** add adult content filter to question list and random endpoints ([#1159](https://github.com/antoinezanardi/goat-it-api/issues/1159)) ([18f0508](https://github.com/antoinezanardi/goat-it-api/commit/18f05085471b6a9c25e8beddf82237c3e4a0234d))
* **question:** add isAdultContent flag to questions ([#1156](https://github.com/antoinezanardi/goat-it-api/issues/1156)) ([69444f7](https://github.com/antoinezanardi/goat-it-api/commit/69444f715ac597ccd4f00d03248866b19f647d66))

### 🐛 Bug Fixes

* **acceptance:** harden teardown to avoid hook timeouts and orphaned app processes ([#1158](https://github.com/antoinezanardi/goat-it-api/issues/1158)) ([0561f0a](https://github.com/antoinezanardi/goat-it-api/commit/0561f0a0fcdb5a0ce3166c61baed36df7ddf132b))

### ✅ Tests

* align unit test specs with repository testing conventions ([#1184](https://github.com/antoinezanardi/goat-it-api/issues/1184)) ([7bdfe20](https://github.com/antoinezanardi/goat-it-api/commit/7bdfe203d91c2d5d7c9e9a172e05e24e6b585b37))

### 🧹 Chore

* sync release v1.24.1 from main ([82377c4](https://github.com/antoinezanardi/goat-it-api/commit/82377c4afe4dc8cbb325b93cf30ed146639cd54a))

### 📦 Upgraded Dependencies

| Package | Version |
| :--- | :---: |
| `fastify` | `^5.12.7` |
| `mongoose` | `^9.11.2` |
| `nestjs-pino` | `^5.3.1` |
| `zod` | `^4.6.7` |
| `nest monorepo` | `^12.1.2` |
| `@cucumber/cucumber` | `^13.3.0` |
| `@swc/core` | `^1.16.18` |
| `@types/node` | `^24.19.2` |
| `conventional-changelog-conventionalcommits` | `^10.4.1` |
| `conventional-changelog-writer` | `^9.3.0` |
| `dotenv` | `^18.0.8` |
| `eslint` | `^10.12.0` |
| `eslint-plugin-oxlint` | `v1.87.0` |
| `eslint-plugin-unicorn` | `v78` |
| `lint-staged` | `^17.6.0` |
| `oxlint` | `^1.87.0` |
| `oxlint-tsgolint` | `^7.0.2004` |
| `pino-pretty` | `^13.2.0` |
| `tsc-alias` | `^1.9.7` |
| `tsdown` | `^0.23.1` |
| `mongo docker tag` | `v9.0.4` |
| `node.js` | `v26.12.0` |
| `oxlint monorepo` | `v1.88.0` |
| `pnpm` | `v12.9.1` |
| `sonarsource/sonarqube-scan-action action` | `v8.3` |
| `typescript-eslint monorepo` | `^8.71.2` |
| `vitest monorepo` | `^4.1.12` |

## [1.24.1](https://github.com/antoinezanardi/goat-it-api/compare/v1.24.0...v1.24.1) (2026-09-25)

### 🐛 Bug Fixes

* **question:** shuffle random search results to remove order bias ([#1128](https://github.com/antoinezanardi/goat-it-api/issues/1128)) ([816c54f](https://github.com/antoinezanardi/goat-it-api/commit/816c54ffb5ceb08b4df430ba9bfb105273d55fc1)), references [#1126](https://github.com/antoinezanardi/goat-it-api/issues/1126) [#1126](https://github.com/antoinezanardi/goat-it-api/issues/1126) [#1126](https://github.com/antoinezanardi/goat-it-api/issues/1126)

### 🧹 Chore

* **eslint:** cover all unset rules and fix new violations ([#1135](https://github.com/antoinezanardi/goat-it-api/issues/1135)) ([ef098d8](https://github.com/antoinezanardi/goat-it-api/commit/ef098d88adfeaac8a50c8ab84d5ca5fdf41d8b66))
* **lib:** bump ts lib to esnext ([#1137](https://github.com/antoinezanardi/goat-it-api/issues/1137)) ([49302eb](https://github.com/antoinezanardi/goat-it-api/commit/49302eb9e69414d06f3901de75c42b9b562fedd1)), closes [#1132](https://github.com/antoinezanardi/goat-it-api/issues/1132)
* sync release v1.24.0 from main ([bdc4cac](https://github.com/antoinezanardi/goat-it-api/commit/bdc4cac9d149e9dcc42a9d76889e564de705b764))

### 📦 Upgraded Dependencies

| Package | Version |
| :--- | :---: |
| `@nestjs/platform-fastify` | `^12.1.0` |
| `@nestjs/swagger` | `^12.0.2` |
| `@nestjs/terminus` | `^12.1.0` |
| `mongoose` | `^9.10.2` |
| `nestjs-pino` | `^5.2.1` |
| `radashi` | `^12.9.6` |
| `nest monorepo` | `^12.0.4` |
| `commitlint monorepo` | `^21.2.3` |
| `@nestjs/cli` | `^12.0.7` |
| `dotenv` | `^18.0.3` |
| `eslint-plugin-oxlint` | `v1.85.0` |
| `oxlint-tsgolint` | `^7.0.2003` |
| `tsx` | `^4.23.15` |
| `unplugin-swc` | `v2` |
| `node.js` | `v26.10.0` |
| `oxlint monorepo` |  |
| `pnpm` | `v12.6.0` |
| `typescript-eslint monorepo` | `^8.70.1` |

## [1.24.0](https://github.com/antoinezanardi/goat-it-api/compare/v1.23.1...v1.24.0) (2026-09-19)

### 🚀 Features

* **question:** exclude not fully translated questions from random search ([#1116](https://github.com/antoinezanardi/goat-it-api/issues/1116)) ([3e4b3e1](https://github.com/antoinezanardi/goat-it-api/commit/3e4b3e1b273a559313b6f2c7d8f5749ead96e0db))

### 🧹 Chore

* sync release v1.23.1 from main ([18673e0](https://github.com/antoinezanardi/goat-it-api/commit/18673e045c608e8b0313fd86853254b511715cd7))

### 📦 Upgraded Dependencies

| Package | Version |
| :--- | :---: |
| `@nestjs/axios` | `^12.0.1` |
| `@nestjs/common` | `^12.0.3` |
| `fastify` | `^5.12.5` |
| `mongoose` | `^9.10.1` |
| `nestjs-pino` | `^5.2.0` |
| `radashi` | `^12.9.5` |
| `type-fest` | `^5.10.0` |
| `zod` | `^4.6.5` |
| `nest monorepo` | `^12.0.3` |
| `@eslint/config-inspector` | `^3.5.0` |
| `@types/node` | `^24.13.6` |
| `dotenv` | `v18` |
| `eslint` | `^10.11.0` |
| `eslint-plugin-unicorn` | `v76` |
| `expect` | `^30.5.2` |
| `oxlint-tsgolint` | `^7.0.2002` |
| `mongo docker tag` | `v8.3.11` |
| `node.js` | `v26.9.0` |
| `oxlint monorepo` | `v1.83.0` |
| `pnpm` | `v12.4.2` |

## [1.23.1](https://github.com/antoinezanardi/goat-it-api/compare/v1.23.0...v1.23.1) (2026-09-12)

### 🧹 Chore

* **schemas:** update schemas package to 0.0.24 ([2480516](https://github.com/antoinezanardi/goat-it-api/commit/2480516591729576e788c2807828f55e38e94cd7))
* sync release v1.23.0 from main ([6b59def](https://github.com/antoinezanardi/goat-it-api/commit/6b59def7a5273bb2d8449d1697c27d6206eb7584))

## [1.23.0](https://github.com/antoinezanardi/goat-it-api/compare/v1.22.1...v1.23.0) (2026-09-12)

### 🚀 Features

* **admin:** add translation completeness filter and stat ([#1047](https://github.com/antoinezanardi/goat-it-api/issues/1047)) ([94d90f5](https://github.com/antoinezanardi/goat-it-api/commit/94d90f53592657b6aa82412d5322b5e0f2417781))
* **opencode:** add translate-questions command for translating not-fully-translated question ([#1062](https://github.com/antoinezanardi/goat-it-api/issues/1062)) ([6bad42c](https://github.com/antoinezanardi/goat-it-api/commit/6bad42cfc37b40a40722d798ce128ac4bb8cf7fa))
* **question:** add applicableLocales for per-question locale-restricted translation completeness ([#1065](https://github.com/antoinezanardi/goat-it-api/issues/1065)) ([e239202](https://github.com/antoinezanardi/goat-it-api/commit/e2392023b76a5eb5f1c3cc80fef0e9c7126f607b))
* **question:** filter public endpoints by applicableLocale ([#1067](https://github.com/antoinezanardi/goat-it-api/issues/1067)) ([9b04feb](https://github.com/antoinezanardi/goat-it-api/commit/9b04feb10552c721f9059ad1e575b779d1ee2776))
* **questions:** filter by ids on GET /questions and GET /admin/questions ([#1094](https://github.com/antoinezanardi/goat-it-api/issues/1094)) ([710a21c](https://github.com/antoinezanardi/goat-it-api/commit/710a21c317b8510a402651ca8e2f1eb4772c5a77))
* **translate-questions:** add option to mark questions as French-only via applicableLocales ([#1075](https://github.com/antoinezanardi/goat-it-api/issues/1075)) ([8668e48](https://github.com/antoinezanardi/goat-it-api/commit/8668e480c18314db440a4a4c55bbb1fffb35a042))

### 🐛 Bug Fixes

* **ci:** remove skip ci token from sync-develop merge message ([#1031](https://github.com/antoinezanardi/goat-it-api/issues/1031)) ([99ae791](https://github.com/antoinezanardi/goat-it-api/commit/99ae7915683268660dbe0079d8131c77cdc8987f))

### 📖 Docs

* **opencode:** align agentic workflow with web-game reference ([#1045](https://github.com/antoinezanardi/goat-it-api/issues/1045)) ([e1adef3](https://github.com/antoinezanardi/goat-it-api/commit/e1adef3d8deadc010966c30bc101f1fa2d959ed3))

### 🔩 Refactor

* **acceptance:** add lint-acceptance-tests command for acceptance test convention audit ([#1059](https://github.com/antoinezanardi/goat-it-api/issues/1059)) ([3bdda60](https://github.com/antoinezanardi/goat-it-api/commit/3bdda608d4c14ee3fc122eeae2c0fac3f9ec1c5a))
* **specs:** add lint unit tests for specs quality and refactor them ([#1056](https://github.com/antoinezanardi/goat-it-api/issues/1056)) ([6895122](https://github.com/antoinezanardi/goat-it-api/commit/68951226895bbfe296920448e8c43bec34dfac49))

### ⚡️ Performance

* **cors:** use Zod validate and hoisted schema for origin check ([#1093](https://github.com/antoinezanardi/goat-it-api/issues/1093)) ([3e0a488](https://github.com/antoinezanardi/goat-it-api/commit/3e0a48857795d4c0fc20c2e20326a756213fb64a))

### 🧹 Chore

* **ai:** remove rtk ([#1014](https://github.com/antoinezanardi/goat-it-api/issues/1014)) ([a08e1f7](https://github.com/antoinezanardi/goat-it-api/commit/a08e1f7ab791bc89edcea6160287052ef9f44a07))
* **plan-writer:** add batch writing strategy for large plans ([#1063](https://github.com/antoinezanardi/goat-it-api/issues/1063)) ([957c5bc](https://github.com/antoinezanardi/goat-it-api/commit/957c5bc62cfe8a64be4ca4490fe41f46a49137e0))
* **plan-writer:** use snippet-only modify steps and mirror admin models ([#1081](https://github.com/antoinezanardi/goat-it-api/issues/1081)) ([3608203](https://github.com/antoinezanardi/goat-it-api/commit/3608203cd4d0123417cb1e9d0e9378c31f2d6d73))
* sync release v1.22.1 from main [skip ci] ([2664fbb](https://github.com/antoinezanardi/goat-it-api/commit/2664fbb5f2c04395cd8c97fd8ad41e4461b0f947))
* trigger ci ([ba0ad0a](https://github.com/antoinezanardi/goat-it-api/commit/ba0ad0ae739b874ead47485b0d30df75303748c6))
* upgrade to nest 12 ([#1053](https://github.com/antoinezanardi/goat-it-api/issues/1053)) ([030fefa](https://github.com/antoinezanardi/goat-it-api/commit/030fefafb3cbc718fc11507eec3fa817996ddb4f))

### 📦 Upgraded Dependencies

| Package | Version |
| :--- | :---: |
| `@nestjs/axios` | `v12` |
| `@nestjs/mongoose` | `v12` |
| `@nestjs/swagger` | `^11.4.7` |
| `@nestjs/terminus` | `v12` |
| `axios` | `^1.20.0` |
| `fastify` | `^5.12.4` |
| `mongoose` | `^9.9.5` |
| `nestjs-pino` | `v5` |
| `radashi` | `^12.9.2` |
| `type-fest` | `^5.9.0` |
| `zod` | `^4.6.2` |
| `nest monorepo` | `^11.2.3` |
| `commitlint monorepo` | `^21.2.2` |
| `@eslint/config-inspector` | `^3.4.1` |
| `@faker-js/faker` | `v10.6.0` |
| `@nestjs/schematics` | `^12.0.1` |
| `@swc/core` | `^1.16.2` |
| `@types/node` | `^24.13.4` |
| `conventional-changelog-conventionalcommits` | `^10.4.0` |
| `eslint` | `^10.9.1` |
| `eslint-plugin-unicorn` | `v74` |
| `expect` | `^30.5.1` |
| `lint-staged` | `^17.5.1` |
| `tsdown` | `^0.23.0` |
| `tsx` | `^4.23.13` |
| `unplugin-swc` | `^1.6.0` |
| `mongo docker tag` | `v8.3.9` |
| `node.js` | `v26.8.2` |
| `oxlint monorepo` | `v1.82.0` |
| `pnpm` | `v12.4.1` |
| `stryker-js monorepo` | `v10` |
| `typescript-eslint monorepo` | `^8.70.0` |
| `vitest monorepo` | `^4.1.11` |

## [1.22.1](https://github.com/antoinezanardi/goat-it-api/compare/v1.22.0...v1.22.1) (2026-08-11)

### 🔁 CI

* **semantic-release:** sync develop with release commit after publishing ([#1010](https://github.com/antoinezanardi/goat-it-api/issues/1010)) ([ec33113](https://github.com/antoinezanardi/goat-it-api/commit/ec33113da96dddf86e560fa548870e3638e18edf))

### 📦 Upgraded Dependencies

| Package | Version |
| :--- | :---: |
| `fastify` | `^5.11.3` |
| `mongoose` | `^9.9.2` |
| `nest monorepo` | `^11.1.29` |
| `@vitest/eslint-plugin` | `^1.6.27` |
| `conventional-changelog-conventionalcommits` | `^10.3.0` |
| `conventional-changelog-writer` | `^9.2.1` |
| `eslint` | `^10.8.1` |
| `tsx` | `^4.23.12` |
| `oxlint monorepo` | `v1.78.0` |
| `pnpm` | `v11.21.0` |
| `typescript-eslint monorepo` | `^8.67.0` |

## [1.22.0](https://github.com/antoinezanardi/goat-it-api/compare/v1.21.1...v1.22.0) (2026-08-07)

### 🚀 Features

* **question:** convert GET /questions/random to POST /questions/search/random ([#993](https://github.com/antoinezanardi/goat-it-api/issues/993)) ([1c6cba4](https://github.com/antoinezanardi/goat-it-api/commit/1c6cba48706e88f187218b166df1e9414abd9083))

### 🐛 Bug Fixes

* **release:** correct retrieved cache ([d1bf0ba](https://github.com/antoinezanardi/goat-it-api/commit/d1bf0ba83c9f8dbc423a812afd091120afec8420))

### 📖 Docs

* **README:** add logo ([#973](https://github.com/antoinezanardi/goat-it-api/issues/973)) ([de913f1](https://github.com/antoinezanardi/goat-it-api/commit/de913f16a6d56a7b7edc01556197ba8b53afbec2))

### 📦 Upgraded Dependencies

| Package | Version |
| :--- | :---: |
| `@fastify/static` | `^10.1.3` |
| `axios` | `^1.19.0` |
| `fastify` | `^5.11.2` |
| `mongoose` | `^9.9.1` |
| `nestjs-zod` | `^5.5.0` |
| `@cucumber/cucumber` | `^13.2.1` |
| `@eslint/config-inspector` | `^3.2.0` |
| `@semantic-release/git` | `^11.0.1` |
| `@swc/core` | `^1.15.47` |
| `@vitest/eslint-plugin` | `^1.6.25` |
| `eslint` | `^10.8.0` |
| `eslint-plugin-oxlint` | `v1.77.0` |
| `eslint-plugin-unicorn` | `v73` |
| `lint-staged` | `^17.3.0` |
| `oxlint` | `^1.77.0` |
| `semantic-release` | `^25.0.9` |
| `tsdown` | `^0.22.14` |
| `tsx` | `^4.23.9` |
| `unplugin-swc` | `^1.5.10` |
| `node.js` | `v26.6.0` |
| `oxlint monorepo` | `v1.76.0` |
| `pnpm` | `v11.20.0` |
| `typescript-eslint monorepo` | `^8.66.0` |

## [1.21.1](https://github.com/antoinezanardi/goat-it-api/compare/v1.21.0...v1.21.1) (2026-07-23)

### 🧹 Chore

* **tsdown:** update unbundle settings and dependencies configuration ([#955](https://github.com/antoinezanardi/goat-it-api/issues/955)) ([45c9bd0](https://github.com/antoinezanardi/goat-it-api/commit/45c9bd01d1914a0ad56f616721e5085e5d029beb))

### 📦 Upgraded Dependencies

| Package | Version |
| :--- | :---: |
| `lint-staged` | `^17.2.0` |

## [1.21.0](https://github.com/antoinezanardi/goat-it-api/compare/v1.20.0...v1.21.0) (2026-07-23)

### 🚀 Features

* **schemas:** export DTO faketories under ./testing/* paths ([#944](https://github.com/antoinezanardi/goat-it-api/issues/944)) ([12f53cd](https://github.com/antoinezanardi/goat-it-api/commit/12f53cd26ccd6e9f8de5d94e8b20c88750eb2d80))
* **stats:** add admin question and question-theme stats endpoints ([#951](https://github.com/antoinezanardi/goat-it-api/issues/951)) ([9de8496](https://github.com/antoinezanardi/goat-it-api/commit/9de849646c9378253bfe07b93d78640b724ceee9))

### 📖 Docs

* **agents:** streamline agent guidelines and update commands section ([#919](https://github.com/antoinezanardi/goat-it-api/issues/919)) ([085e5e3](https://github.com/antoinezanardi/goat-it-api/commit/085e5e3ee305305ae73e02a58274f104ffdd031e))

### 🔩 Refactor

* **skills:** extract plan-writer custom skill from upstream writing-plans ([#923](https://github.com/antoinezanardi/goat-it-api/issues/923)) ([bb07a05](https://github.com/antoinezanardi/goat-it-api/commit/bb07a05755df55f4472db5eee1ec444023acf0cb))

### ✅ Tests

* **env:** parameterize MONGODB_HOST tests for better coverage ([#940](https://github.com/antoinezanardi/goat-it-api/issues/940)) ([919b071](https://github.com/antoinezanardi/goat-it-api/commit/919b07145b03d23e64dd20997617c75288eade88))

### 📦 Upgraded Dependencies

| Package | Version |
| :--- | :---: |
| `@fastify/static` | `^10.1.2` |
| `@nestjs/swagger` | `^11.4.6` |
| `mongoose` | `^9.8.0` |
| `@cucumber/cucumber` | `^13.2.0` |
| `@faker-js/faker` | `v10` |
| `@swc/core` | `^1.15.46` |
| `eslint-plugin-unicorn` | `v72` |
| `lint-staged` | `^17.1.1` |
| `oxlint` | `^1.74.0` |
| `oxlint-tsgolint` | `v7` |
| `semantic-release` | `^25.0.8` |
| `tsdown` | `^0.22.9` |
| `mongo docker tag` | `v8.3.7` |
| `oxlint monorepo` | `v1.75.0` |
| `pnpm` | `v11.16.0` |
| `semantic-release monorepo (major)` |  |
| `typescript-eslint monorepo` | `^8.65.0` |

## [1.20.0](https://github.com/antoinezanardi/goat-it-api/compare/v1.19.0...v1.20.0) (2026-07-14)

### 🚀 Features

* **find-all:** add optional `limit` query parameter to find-all endpoints ([#863](https://github.com/antoinezanardi/goat-it-api/issues/863)) ([a639c6d](https://github.com/antoinezanardi/goat-it-api/commit/a639c6de1b13a204668f453b52d749976c0d7f88))
* **question:** add GET /questions/random endpoint ([#872](https://github.com/antoinezanardi/goat-it-api/issues/872)) ([0df9259](https://github.com/antoinezanardi/goat-it-api/commit/0df9259f34e317154d29bf3f9f6126db70a39f7e))
* **question:** add optional filter query parameters to GET /questions/random ([#873](https://github.com/antoinezanardi/goat-it-api/issues/873)) ([96ca4c5](https://github.com/antoinezanardi/goat-it-api/commit/96ca4c51cd62f39af48ee0d8bfcd2bd07e6709a5))
* **sort:** make sort-by and sort-order optional in Find-All DTO input types ([#862](https://github.com/antoinezanardi/goat-it-api/issues/862)) ([8242d77](https://github.com/antoinezanardi/goat-it-api/commit/8242d77173620c2717e6f683d30e0c882021f98b))

### 📖 Docs

* **agents:** development workflow ([#859](https://github.com/antoinezanardi/goat-it-api/issues/859)) ([960c5f0](https://github.com/antoinezanardi/goat-it-api/commit/960c5f05a18ca3526d3f54da5ac28fff1e6e0036))

### ⚡️ Performance

* **acceptance:** run tests in parallel with 4 isolated workers ([#886](https://github.com/antoinezanardi/goat-it-api/issues/886)) ([739457e](https://github.com/antoinezanardi/goat-it-api/commit/739457ee650e02afe1e01bca1e299675a51c150e))
* **vitest:** enable isolate:false for faster unit tests ([#883](https://github.com/antoinezanardi/goat-it-api/issues/883)) ([ac322a1](https://github.com/antoinezanardi/goat-it-api/commit/ac322a163609e5260f7a95d628b05ad2eef15b98))
* **vitest:** switch test pool from forks to threads ([#880](https://github.com/antoinezanardi/goat-it-api/issues/880)) ([916b123](https://github.com/antoinezanardi/goat-it-api/commit/916b123296d3a28a7f922bd019340b1e4d280a31))

### ✅ Tests

* **fixtures:** add sixty questions and themes fixture sets ([#874](https://github.com/antoinezanardi/goat-it-api/issues/874)) ([30dc707](https://github.com/antoinezanardi/goat-it-api/commit/30dc707ffdcdcd381a6a33843f347192268b389a))
* migrate filter and random-questions tests to sixty fixtures ([#881](https://github.com/antoinezanardi/goat-it-api/issues/881)) ([fb6d4dd](https://github.com/antoinezanardi/goat-it-api/commit/fb6d4dd495ba81a57d984c463889dadcdb5dbc24))

### 🧹 Chore

* **locale:** export isValidLocale helper from locale.helpers ([#913](https://github.com/antoinezanardi/goat-it-api/issues/913)) ([09edded](https://github.com/antoinezanardi/goat-it-api/commit/09edded8968c5cd11830d93fb288293f435f2803))

### 📦 Upgraded Dependencies

| Package | Version |
| :--- | :---: |
| `pin conventional-changelog-writer to v9 for conventionalcommits@10 compat` |  |
| `@fastify/static` | `v10` |
| `@nestjs/swagger` | `^11.4.5` |
| `axios` | `^1.18.1` |
| `fastify` | `^5.9.0` |
| `mongoose` | `^9.7.4` |
| `type-fest` | `^5.8.0` |
| `nest monorepo` | `^11.1.28` |
| `actions/cache action` | `v6` |
| `actions/setup-node action` | `v7` |
| `commitlint monorepo` | `^21.2.0` |
| `@arethetypeswrong/core` | `^0.18.5` |
| `@eslint/config-inspector` | `^3.1.0` |
| `@nestjs/cli` | `^11.0.24` |
| `@types/node` | `^24.13.3` |
| `@typescript/native-preview` | `v7.0.0-dev.20260707.2` |
| `@vitest/eslint-plugin` | `^1.6.23` |
| `commitlint` | `^21.2.1` |
| `conventional-changelog-conventionalcommits` | `v10` |
| `conventional-changelog-writer` | `^9.2.0` |
| `eslint` | `^10.7.0` |
| `eslint-plugin-import-x` | `^4.17.1` |
| `eslint-plugin-oxlint` | `v1.73.0` |
| `eslint-plugin-unicorn` | `v71` |
| `oxlint` | `^1.73.0` |
| `oxlint-tsgolint` | `^0.24.0` |
| `semantic-release` | `^25.0.7` |
| `tsdown` | `^0.22.7` |
| `tsx` | `^4.23.1` |
| `node.js` | `v26.5.0` |
| `oxlint monorepo` | `v1.72.0` |
| `pnpm` | `v11.9.0` |
| `raven-actions/actionlint action` | `v2.2.0` |
| `swc monorepo` |  |
| `typescript-eslint monorepo` | `^8.64.0` |
| `vitest monorepo` | `^4.1.10` |

## [1.19.0](https://github.com/antoinezanardi/goat-it-api/compare/v1.18.1...v1.19.0) (2026-06-21)

### 🚀 Features

* **filter:** add filtering options for questions and themes ([#795](https://github.com/antoinezanardi/goat-it-api/issues/795)) ([2ad177f](https://github.com/antoinezanardi/goat-it-api/commit/2ad177f3efc4e8f12313a7ddd6bffb51c4b6ace8))
* **schema:** add typecheck step and update version to 0.0.11 ([#791](https://github.com/antoinezanardi/goat-it-api/issues/791)) ([f2c09a6](https://github.com/antoinezanardi/goat-it-api/commit/f2c09a61496b6f95a77d6f8e6f3cff3fc92a75c6))
* **sort:** add sorting functionality for questions and themes ([#785](https://github.com/antoinezanardi/goat-it-api/issues/785)) ([2246177](https://github.com/antoinezanardi/goat-it-api/commit/2246177e781aaee0ef58dade8e96126eaf93a2be)), closes [/#diff-d56e5dafe19b1991b923a61c1c13732fa42098cbd3f6b5b6d7d1abffaac39e1aR1-R5](https://github.com/antoinezanardi///issues/diff-d56e5dafe19b1991b923a61c1c13732fa42098cbd3f6b5b6d7d1abffaac39e1aR1-R5) [/#diff-822f26a7017f71f8c5d3082ebd0f29783311673588a7fc1ce5a6e55cdaf8f5d1R1-R5](https://github.com/antoinezanardi///issues/diff-822f26a7017f71f8c5d3082ebd0f29783311673588a7fc1ce5a6e55cdaf8f5d1R1-R5) [/#diff-c555d08132f62ee44a28aad4df66781f8cc21fd7e86ab2b7f17d1d2c165b5ca9R5-R6](https://github.com/antoinezanardi///issues/diff-c555d08132f62ee44a28aad4df66781f8cc21fd7e86ab2b7f17d1d2c165b5ca9R5-R6)
* **sort:** enhance semantic sorting ([#789](https://github.com/antoinezanardi/goat-it-api/issues/789)) ([8ef9909](https://github.com/antoinezanardi/goat-it-api/commit/8ef9909463472c1af1b7d2cf3036139206324dc6))

### 📖 Docs

* **agents:** clarify lint rule disabling guidelines in documentation ([#796](https://github.com/antoinezanardi/goat-it-api/issues/796)) ([c6a5ec9](https://github.com/antoinezanardi/goat-it-api/commit/c6a5ec99e634029ccc96c72cfa1f2603f6c13c45))

### 🔩 Refactor

* **acceptance:** simplify acceptance tests constants and documentation ([#784](https://github.com/antoinezanardi/goat-it-api/issues/784)) ([9601184](https://github.com/antoinezanardi/goat-it-api/commit/9601184cd873b1607cda157728f2c6dd3be302b6))
* **project:** restructure to improve DDD architecture and imports ([#788](https://github.com/antoinezanardi/goat-it-api/issues/788)) ([5e92bd9](https://github.com/antoinezanardi/goat-it-api/commit/5e92bd96a1367a76c1eb0086ab1dd98172a934a3))

### 🧹 Chore

* **config:** update SWC and TypeScript configurations for ES2024 ([#779](https://github.com/antoinezanardi/goat-it-api/issues/779)) ([2a02516](https://github.com/antoinezanardi/goat-it-api/commit/2a025162899a676b8e9c0f5e7c9c167282686f96))

### 📦 Upgraded Dependencies

| Package | Version |
| :--- | :---: |
| `axios` | `^1.18.0` |
| `mongoose` | `^9.7.1` |
| `type-fest` | `^5.7.0` |
| `nest monorepo` | `^11.1.27` |
| `actions/checkout action` | `v7` |
| `commitlint monorepo` | `^21.0.2` |
| `@arethetypeswrong/core` | `^0.18.3` |
| `@cucumber/cucumber` | `v13` |
| `@eslint/config-inspector` | `^3.0.4` |
| `@faker-js/faker` | `^10.5.0` |
| `@types/node` | `^24.13.2` |
| `@typescript/native-preview` | `v7.0.0-dev.20260621.1` |
| `@vitest/eslint-plugin` | `^1.6.20` |
| `eslint` | `^10.4.1` |
| `eslint-import-resolver-typescript` | `^4.4.5` |
| `eslint-plugin-unicorn` | `v68` |
| `lint-staged` | `^17.0.8` |
| `tsdown` | `^0.22.1` |
| `tsx` | `^4.22.4` |
| `eslint monorepo` | `^10.5.0` |
| `mongo docker tag` | `v8.3.4` |
| `node.js` | `v26.3.1` |
| `oxlint monorepo` | `v1.68.0` |
| `pnpm` | `v11.8.0` |
| `semantic-release monorepo` | `^25.0.5` |
| `sonarsource/sonarqube-scan-action action` | `v8.2` |
| `swc monorepo` | `^1.15.41` |
| `typescript-eslint monorepo` | `^8.61.1` |
| `vitest monorepo` | `^4.1.9` |

## [1.18.1](https://github.com/antoinezanardi/goat-it-api/compare/v1.18.0...v1.18.1) (2026-05-27)

### 🐛 Bug Fixes

* **docker:** update CMD to run main.js directly for production ([47bcffd](https://github.com/antoinezanardi/goat-it-api/commit/47bcffd2de4bc33a9763f3606bd38b1107318aa4))

### 📦 Upgraded Dependencies

| Package | Version |
| :--- | :---: |
| `@nestjs/swagger` | `^11.4.4` |
| `axios` | `^1.16.1` |
| `mongoose` | `^9.6.2` |
| `nestjs-zod` | `^5.4.0` |
| `radashi` | `^12.9.1` |
| `nest monorepo` | `^11.1.24` |
| `commitlint monorepo` | `^21.0.1` |
| `commitlint monorepo to v21 (major)` |  |
| `@cucumber/cucumber` | `^12.9.0` |
| `@eslint/config-inspector` | `v3` |
| `@nestjs/testing` | `^11.1.23` |
| `@semantic-release/release-notes-generator` | `^14.1.1` |
| `@swc/core` | `^1.15.40` |
| `@types/node` | `^24.12.4` |
| `@typescript/native-preview` | `v7.0.0-dev.20260527.1` |
| `@vitest/eslint-plugin` | `^1.6.18` |
| `eslint` | `^10.4.0` |
| `expect` | `^30.4.1` |
| `jiti` | `^2.7.0` |
| `lint-staged` | `v17` |
| `oxlint-tsgolint` | `^0.23.0` |
| `tsdown` | `^0.22.0` |
| `tsx` | `^4.22.3` |
| `mongo docker tag` | `v8.3.2` |
| `oxlint monorepo` | `v1.67.0` |
| `pnpm` | `v11.1.2` |
| `sonarsource/sonarqube-scan-action action` | `v8.1` |
| `typescript-eslint monorepo` | `^8.60.0` |
| `vitest monorepo` | `^4.1.7` |

## [1.18.0](https://github.com/antoinezanardi/goat-it-api/compare/v1.17.0...v1.18.0) (2026-05-04)

### 🚀 Features

* **question:** implement modify question use case and DTOs ([#712](https://github.com/antoinezanardi/goat-it-api/issues/712)) ([05b9e85](https://github.com/antoinezanardi/goat-it-api/commit/05b9e85acf19b997b304d5fc2e96f4ee76a12e60))

### 📦 Upgraded Dependencies

| Package | Version |
| :--- | :---: |
| `@fastify/static` | `^9.1.3` |
| `@nestjs/swagger` | `^11.4.2` |
| `axios` | `^1.16.0` |
| `fastify` | `^5.8.5` |
| `mongoose` | `^9.6.1` |
| `type-fest` | `^5.6.0` |
| `zod` | `^4.4.3` |
| `commitlint monorepo` | `^20.5.3` |
| `@cucumber/cucumber` | `^12.8.2` |
| `@eslint/config-inspector` | `v2` |
| `@nestjs/cli` | `^11.0.21` |
| `@nestjs/schematics` | `^11.1.0` |
| `@swc/core` | `^1.15.33` |
| `@typescript/native-preview` | `v7.0.0-dev.20260503.1` |
| `@vitest/eslint-plugin` | `^1.6.16` |
| `commitlint` | `^20.5.2` |
| `eslint` | `^10.3.0` |
| `oxlint-tsgolint` | `^0.22.1` |
| `tsdown` | `^0.21.9` |
| `typescript` | `^6.0.3` |
| `mongo docker tag` | `v8.2.7` |
| `oxlint monorepo` | `v1.62.0` |
| `pnpm` | `v10.33.2` |
| `sonarsource/sonarqube-scan-action action` | `v8` |
| `typescript-eslint monorepo` | `^8.59.1` |
| `vitest monorepo` | `^4.1.5` |

## [1.17.0](https://github.com/antoinezanardi/goat-it-api/compare/v1.16.0...v1.17.0) (2026-04-14)

### 🚀 Features

* **changelog:** enhance release notes generation and formatting ([#644](https://github.com/antoinezanardi/goat-it-api/issues/644)) ([b862e2b](https://github.com/antoinezanardi/goat-it-api/commit/b862e2b3c2decb053e090ee7fd63d838b3adbce8))
* **question-theme-assignment:** add modification functionality and error handling ([#659](https://github.com/antoinezanardi/goat-it-api/issues/659)) ([9522a0c](https://github.com/antoinezanardi/goat-it-api/commit/9522a0cd999f2ddd461f7dd7a4a5929d504d2cf0))
* **release:** group dependency upgrades into a dedicated table in changelogs ([#642](https://github.com/antoinezanardi/goat-it-api/issues/642)) ([e5a34a6](https://github.com/antoinezanardi/goat-it-api/commit/e5a34a6788fcb65e4ab047bceca54b7116966543)), closes [#624](https://github.com/antoinezanardi/goat-it-api/issues/624) [#624](https://github.com/antoinezanardi/goat-it-api/issues/624)

### 📖 Docs

* **agents:** enhance Definition of Done checklist for clarity ([#663](https://github.com/antoinezanardi/goat-it-api/issues/663)) ([5d3f529](https://github.com/antoinezanardi/goat-it-api/commit/5d3f529e48d0fedb3a0ced41cd58188ec888edd6))

### 🔩 Refactor

* **dto:** improve question theme and content DTOs with new validators ([#657](https://github.com/antoinezanardi/goat-it-api/issues/657)) ([d012892](https://github.com/antoinezanardi/goat-it-api/commit/d012892d1ab9440df20031e349d62d0209c53ada))

### 🧹 Chore

* **docs:** add new skill documentation for writing and brainstorming ([#651](https://github.com/antoinezanardi/goat-it-api/issues/651)) ([e5cdc6e](https://github.com/antoinezanardi/goat-it-api/commit/e5cdc6e427772c7bb55a1e35b0c1256490865637))

### 📦 Upgraded Dependencies

| Package | Version |
| :--- | :---: |
| `@fastify/static` | `^9.1.0` |
| `@nestjs/swagger` | `^11.2.7` |
| `axios` | `^1.15.0` |
| `mongoose` | `^9.4.1` |
| `nestjs-zod` | `^5.3.0` |
| `nest monorepo` | `^11.1.19` |
| `actions/github-script action` | `v9` |
| `@cucumber/cucumber` | `^12.8.1` |
| `@swc/cli` | `^0.8.1` |
| `@swc/core` | `^1.15.24` |
| `@types/node` | `^24.12.2` |
| `@typescript/native-preview` | `v7.0.0-dev.20260414.1` |
| `@vitest/eslint-plugin` | `^1.6.15` |
| `dotenv` | `^17.4.2` |
| `eslint` | `^10.2.0` |
| `eslint-plugin-oxlint` | `v1.60.0` |
| `oxlint` | `^1.60.0` |
| `oxlint-tsgolint` | `^0.20.0` |
| `tsdown` | `^0.21.8` |
| `node.js` | `v25.9.0` |
| `pnpm/action-setup action` | `v6` |
| `sonarsource/sonarqube-scan-action action` | `v7.1.0` |
| `stryker-js monorepo` | `^9.6.1` |
| `typescript-eslint monorepo` | `^8.58.2` |
| `vitest monorepo` | `^4.1.4` |

## [1.16.0](https://github.com/antoinezanardi/goat-it-api/compare/v1.15.0...v1.16.0) (2026-03-31)

### 🚀 Features

* **constants:** add new constants for error handling and localization in schema package ([#621](https://github.com/antoinezanardi/goat-it-api/issues/621)) ([ec0f69a](https://github.com/antoinezanardi/goat-it-api/commit/ec0f69a1cad728250e227d5e8643f9abc0291eeb))
* **validation:** add localized text validation for empty locales ([#618](https://github.com/antoinezanardi/goat-it-api/issues/618)) ([36b82f2](https://github.com/antoinezanardi/goat-it-api/commit/36b82f2ce6e3d606aaa553048d5b32f3c3dcd287))

### 🐛 Bug Fixes

* **deps:** update dependency axios to ^1.14.0 ([#611](https://github.com/antoinezanardi/goat-it-api/issues/611)) ([266d0b5](https://github.com/antoinezanardi/goat-it-api/commit/266d0b51744d740c7f9e02bcffec176e0ae9abab))
* **deps:** update dependency mongoose to ^9.3.2 ([#595](https://github.com/antoinezanardi/goat-it-api/issues/595)) ([e82d923](https://github.com/antoinezanardi/goat-it-api/commit/e82d92329791ab4713e457e1a50676deef65df0a))
* **deps:** update dependency mongoose to ^9.3.3 ([#606](https://github.com/antoinezanardi/goat-it-api/issues/606)) ([41330fd](https://github.com/antoinezanardi/goat-it-api/commit/41330fd5baee99cafb477ab0dd1d02e8a1e51346))

### 🧹 Chore

* **deps:** update dependency @faker-js/faker to ^10.4.0 ([#598](https://github.com/antoinezanardi/goat-it-api/issues/598)) ([a294273](https://github.com/antoinezanardi/goat-it-api/commit/a294273b83d1c947c0b67db32ee214fc47e5ab49))
* **deps:** update dependency @typescript/native-preview to v7.0.0-dev.20260331.1 ([#599](https://github.com/antoinezanardi/goat-it-api/issues/599)) ([4003b4a](https://github.com/antoinezanardi/goat-it-api/commit/4003b4a1cd5fa7dc6092a33187fd81d8171b122c))
* **deps:** update dependency @vitest/eslint-plugin to ^1.6.14 ([#620](https://github.com/antoinezanardi/goat-it-api/issues/620)) ([b631e07](https://github.com/antoinezanardi/goat-it-api/commit/b631e072abf7d04edaee9d8fbb10bbe69e72dd6c))
* **deps:** update dependency conventional-changelog-conventionalcommits to ^9.3.1 ([#614](https://github.com/antoinezanardi/goat-it-api/issues/614)) ([beee1dd](https://github.com/antoinezanardi/goat-it-api/commit/beee1dd8747ca39365898b3bc962458d30408c46))
* **deps:** update dependency eslint to v10 ([#484](https://github.com/antoinezanardi/goat-it-api/issues/484)) ([13bfa62](https://github.com/antoinezanardi/goat-it-api/commit/13bfa62026e410edd7728c01dbce1fbad2130f68))
* **deps:** update dependency eslint-plugin-unicorn to v64 ([#612](https://github.com/antoinezanardi/goat-it-api/issues/612)) ([20b1141](https://github.com/antoinezanardi/goat-it-api/commit/20b11412a4098693dc5229a9090fb754daa38dd6))
* **deps:** update dependency oxlint-tsgolint to ^0.17.2 ([#597](https://github.com/antoinezanardi/goat-it-api/issues/597)) ([2cd8404](https://github.com/antoinezanardi/goat-it-api/commit/2cd840411fa9e16bc57de720b875a4f1b8d645a5))
* **deps:** update dependency oxlint-tsgolint to ^0.17.3 ([#600](https://github.com/antoinezanardi/goat-it-api/issues/600)) ([ddd1f9f](https://github.com/antoinezanardi/goat-it-api/commit/ddd1f9f5b0d9d9bca866f35309078c6c981a85eb))
* **deps:** update dependency oxlint-tsgolint to ^0.18.0 ([#605](https://github.com/antoinezanardi/goat-it-api/issues/605)) ([fc2bf63](https://github.com/antoinezanardi/goat-it-api/commit/fc2bf63f73fc5c45013923681eb4982b7a052eb6))
* **deps:** update dependency oxlint-tsgolint to ^0.18.1 ([#610](https://github.com/antoinezanardi/goat-it-api/issues/610)) ([4e90f41](https://github.com/antoinezanardi/goat-it-api/commit/4e90f41dbaade84b9d5f29315750facc18559cd3))
* **deps:** update dependency tsdown to ^0.21.5 ([#604](https://github.com/antoinezanardi/goat-it-api/issues/604)) ([374984e](https://github.com/antoinezanardi/goat-it-api/commit/374984e163f1f2b4e9948accc6b43cf4efa7e433))
* **deps:** update dependency tsdown to ^0.21.6 ([#609](https://github.com/antoinezanardi/goat-it-api/issues/609)) ([176c3b1](https://github.com/antoinezanardi/goat-it-api/commit/176c3b13cd9df91545530c6305758ddc48cd8151))
* **deps:** update dependency tsdown to ^0.21.7 ([#613](https://github.com/antoinezanardi/goat-it-api/issues/613)) ([3a3cb0a](https://github.com/antoinezanardi/goat-it-api/commit/3a3cb0ad1b02c6685f41423f1984973080b22249))
* **deps:** update dependency typescript to v6 ([#594](https://github.com/antoinezanardi/goat-it-api/issues/594)) ([fb93149](https://github.com/antoinezanardi/goat-it-api/commit/fb93149fac50a6916d9da81dd10d2a761848a3f1))
* **deps:** update nest monorepo ([#617](https://github.com/antoinezanardi/goat-it-api/issues/617)) ([3735d24](https://github.com/antoinezanardi/goat-it-api/commit/3735d24bb44db21c278920b521524e5d0916cb5f))
* **deps:** update node.js to v25.8.2 ([#603](https://github.com/antoinezanardi/goat-it-api/issues/603)) ([c4c0cb2](https://github.com/antoinezanardi/goat-it-api/commit/c4c0cb2cb8d3cf81902c1ddbcd22d814f1c4f0ba))
* **deps:** update node.js to v25.8.2 ([#607](https://github.com/antoinezanardi/goat-it-api/issues/607)) ([63d5b9d](https://github.com/antoinezanardi/goat-it-api/commit/63d5b9d418a070714a71c6df145516d794abf75f))
* **deps:** update oxlint monorepo to v1.57.0 ([#601](https://github.com/antoinezanardi/goat-it-api/issues/601)) ([92336fa](https://github.com/antoinezanardi/goat-it-api/commit/92336fa331f5cf71e1857b4e1f774af681a7928d))
* **deps:** update oxlint monorepo to v1.58.0 ([#619](https://github.com/antoinezanardi/goat-it-api/issues/619)) ([e770f59](https://github.com/antoinezanardi/goat-it-api/commit/e770f59e22f3b8885f3fb53811817f412b6b55e6))
* **deps:** update pnpm to v10.33.0 ([#602](https://github.com/antoinezanardi/goat-it-api/issues/602)) ([bdeda45](https://github.com/antoinezanardi/goat-it-api/commit/bdeda459b68ce50c1c09bf8f695fb12145333530))
* **deps:** update typescript-eslint monorepo to ^8.57.2 ([#593](https://github.com/antoinezanardi/goat-it-api/issues/593)) ([5cb31d1](https://github.com/antoinezanardi/goat-it-api/commit/5cb31d15a0c846e149d13b85311e923bc26c932b))
* **deps:** update typescript-eslint monorepo to ^8.58.0 ([#615](https://github.com/antoinezanardi/goat-it-api/issues/615)) ([0e980ca](https://github.com/antoinezanardi/goat-it-api/commit/0e980cae8792c7185251e9f737ff9741102f1ff4))
* **deps:** update vitest monorepo to ^4.1.2 ([#608](https://github.com/antoinezanardi/goat-it-api/issues/608)) ([4a576a1](https://github.com/antoinezanardi/goat-it-api/commit/4a576a1892fd7116a7bf83b9e72c343b1405cc2d))

## [1.15.0](https://github.com/antoinezanardi/goat-it-api/compare/v1.14.0...v1.15.0) (2026-03-23)

### 🚀 Features

* **ai:** auto-learn skill is loaded to any build and plan agents ([#583](https://github.com/antoinezanardi/goat-it-api/issues/583)) ([aacaced](https://github.com/antoinezanardi/goat-it-api/commit/aacaced7b99c41a6f93d4fea46a9e7f129a3695c))
* **docs:** add new skills and configuration files for agents ([#577](https://github.com/antoinezanardi/goat-it-api/issues/577)) ([815096d](https://github.com/antoinezanardi/goat-it-api/commit/815096dc9ea37ca20c8d5bdd4336ac61f91a1f91))
* **error-handling:** add errorCode field to API response exceptions ([#590](https://github.com/antoinezanardi/goat-it-api/issues/590)) ([acdd93c](https://github.com/antoinezanardi/goat-it-api/commit/acdd93caf51e161f8731f97bfa04a1af45a8da37))
* **question-theme:** add color property to question theme models ([#579](https://github.com/antoinezanardi/goat-it-api/issues/579)) ([df4a670](https://github.com/antoinezanardi/goat-it-api/commit/df4a670161ad1cfd761cb2f935defdbd8f5c80cf))
* **question-theme:** add live question count check for archiving ([#588](https://github.com/antoinezanardi/goat-it-api/issues/588)) ([4f77be2](https://github.com/antoinezanardi/goat-it-api/commit/4f77be232b6217fa3ec79708cd2fecba510527d9))
* **skills:** add auto-learn skill for self-learning doc enhancement ([87a6011](https://github.com/antoinezanardi/goat-it-api/commit/87a60111bac1f8016fdf73a06ba7d447e38b8b95))

### 🐛 Bug Fixes

* **deps:** update dependency fastify to ^5.8.4 ([#589](https://github.com/antoinezanardi/goat-it-api/issues/589)) ([6ce3a80](https://github.com/antoinezanardi/goat-it-api/commit/6ce3a80daddfde9a8865e8b2ef2eccf55fac02ca))
* **deps:** update dependency mongoose to ^9.3.0 ([#549](https://github.com/antoinezanardi/goat-it-api/issues/549)) ([8a63f87](https://github.com/antoinezanardi/goat-it-api/commit/8a63f87d3e66f7b8bd2cc8d6fbc627bd5d94ff7e))
* **deps:** update dependency mongoose to ^9.3.1 ([#574](https://github.com/antoinezanardi/goat-it-api/issues/574)) ([91def6b](https://github.com/antoinezanardi/goat-it-api/commit/91def6b2836dcad779fa9d39fc16024e9dba4d5b))
* **deps:** update dependency nestjs-pino to ^4.6.1 ([#563](https://github.com/antoinezanardi/goat-it-api/issues/563)) ([7771567](https://github.com/antoinezanardi/goat-it-api/commit/7771567b8a368975192aee3082c9eea2afb32b26))
* **deps:** update dependency nestjs-zod to ^5.2.1 ([#584](https://github.com/antoinezanardi/goat-it-api/issues/584)) ([f5e47cb](https://github.com/antoinezanardi/goat-it-api/commit/f5e47cba93bd24e0dcb7fc189cf96b28561efb9d))
* **deps:** update dependency type-fest to ^5.5.0 ([#576](https://github.com/antoinezanardi/goat-it-api/issues/576)) ([3331d0e](https://github.com/antoinezanardi/goat-it-api/commit/3331d0ed8acadaf051a35b1174f1b143c0c9b1c4))
* **deps:** update nest monorepo to ^11.1.17 ([#569](https://github.com/antoinezanardi/goat-it-api/issues/569)) ([185d513](https://github.com/antoinezanardi/goat-it-api/commit/185d513b043c4c3ba7485557301b795102898748))

### 📖 Docs

* **agents:** add acceptance test guide to AGENTS.md ([#581](https://github.com/antoinezanardi/goat-it-api/issues/581)) ([767cb23](https://github.com/antoinezanardi/goat-it-api/commit/767cb235a711039ddd550ba64e31eb167197599f))
* **agents:** enhance agent workflow guardrails and testing guidelines ([#587](https://github.com/antoinezanardi/goat-it-api/issues/587)) ([62fae71](https://github.com/antoinezanardi/goat-it-api/commit/62fae71d85ade4dca7004fb7af60a099627c11df))
* **agents:** update auto-learn skill documentation for clarity ([2c848e0](https://github.com/antoinezanardi/goat-it-api/commit/2c848e0ba87a52356fa46398ad53764fab766d95))

### 🔩 Refactor

* **faketories:** replace boolean checks with faker.helpers.maybe ([#580](https://github.com/antoinezanardi/goat-it-api/issues/580)) ([7ceeab6](https://github.com/antoinezanardi/goat-it-api/commit/7ceeab659fe287be7c078adafed35faf2cfb1007))
* **logger:** simplify logger mocking logic in tests ([#592](https://github.com/antoinezanardi/goat-it-api/issues/592)) ([3d9e2c5](https://github.com/antoinezanardi/goat-it-api/commit/3d9e2c518c0fd66740872356d127229c1b05288b))

### 🧹 Chore

* **deps:** update commitlint monorepo to ^20.4.4 ([#558](https://github.com/antoinezanardi/goat-it-api/issues/558)) ([656fabf](https://github.com/antoinezanardi/goat-it-api/commit/656fabf07ce61d36b80d060740dbb26ce2090976))
* **deps:** update commitlint monorepo to ^20.5.0 ([#567](https://github.com/antoinezanardi/goat-it-api/issues/567)) ([ec2dd8f](https://github.com/antoinezanardi/goat-it-api/commit/ec2dd8f377661b31eba479f33933cb9b9862a143))
* **deps:** update dependency @swc/core to ^1.15.21 ([#586](https://github.com/antoinezanardi/goat-it-api/issues/586)) ([f0ce5b1](https://github.com/antoinezanardi/goat-it-api/commit/f0ce5b1652385c7f7fbe35cef602a4bac5f02a20))
* **deps:** update dependency @typescript/native-preview to v7.0.0-dev.20260313.1 ([#553](https://github.com/antoinezanardi/goat-it-api/issues/553)) ([85dc00f](https://github.com/antoinezanardi/goat-it-api/commit/85dc00f3b443dfc4e43d6143d90120fc4fefd32d))
* **deps:** update dependency @typescript/native-preview to v7.0.0-dev.20260323.1 ([#564](https://github.com/antoinezanardi/goat-it-api/issues/564)) ([5dffe82](https://github.com/antoinezanardi/goat-it-api/commit/5dffe8230ca86ca1b65dc610556d96b7d1ef3c45))
* **deps:** update dependency @vitest/eslint-plugin to ^1.6.11 ([#560](https://github.com/antoinezanardi/goat-it-api/issues/560)) ([b5d24c9](https://github.com/antoinezanardi/goat-it-api/commit/b5d24c9209655d9b0619de1f82fff821940ad713))
* **deps:** update dependency @vitest/eslint-plugin to ^1.6.12 ([#562](https://github.com/antoinezanardi/goat-it-api/issues/562)) ([13b5b06](https://github.com/antoinezanardi/goat-it-api/commit/13b5b0653bc5062b3613d5780839c711b7b4cb51))
* **deps:** update dependency @vitest/eslint-plugin to ^1.6.13 ([#585](https://github.com/antoinezanardi/goat-it-api/issues/585)) ([62eefc4](https://github.com/antoinezanardi/goat-it-api/commit/62eefc459da1db177c058839671bf8b7d34604ce))
* **deps:** update dependency lint-staged to ^16.4.0 ([#565](https://github.com/antoinezanardi/goat-it-api/issues/565)) ([1c22a93](https://github.com/antoinezanardi/goat-it-api/commit/1c22a93e187fe844c06cf519728a0e1a9f1923df))
* **deps:** update dependency oxlint to ^1.53.0 ([#552](https://github.com/antoinezanardi/goat-it-api/issues/552)) ([6c7dc1e](https://github.com/antoinezanardi/goat-it-api/commit/6c7dc1ebe8dbc6b2e31f2989b9ba28992e02b183))
* **deps:** update dependency oxlint-tsgolint to ^0.17.0 ([#568](https://github.com/antoinezanardi/goat-it-api/issues/568)) ([ef05c3d](https://github.com/antoinezanardi/goat-it-api/commit/ef05c3d8071358c89d6d3658e218c8494222ab7b))
* **deps:** update dependency oxlint-tsgolint to ^0.17.1 ([#578](https://github.com/antoinezanardi/goat-it-api/issues/578)) ([924561d](https://github.com/antoinezanardi/goat-it-api/commit/924561dbe9d0e5aa38cf90c9bcc634b64779b21b))
* **deps:** update dependency tsdown to ^0.21.2 ([#556](https://github.com/antoinezanardi/goat-it-api/issues/556)) ([3e3d57e](https://github.com/antoinezanardi/goat-it-api/commit/3e3d57e2cdd5dcda4dfec8f59064bf283d68dab4))
* **deps:** update dependency tsdown to ^0.21.3 ([#566](https://github.com/antoinezanardi/goat-it-api/issues/566)) ([270bb08](https://github.com/antoinezanardi/goat-it-api/commit/270bb087031b7938435c318c23f42d6d82ed6112))
* **deps:** update dependency tsdown to ^0.21.4 ([#571](https://github.com/antoinezanardi/goat-it-api/issues/571)) ([7c6e433](https://github.com/antoinezanardi/goat-it-api/commit/7c6e43326f9f46e543601aef0217ab09d53e046a))
* **deps:** update mongo docker tag to v8.2.6 ([#575](https://github.com/antoinezanardi/goat-it-api/issues/575)) ([8ea0995](https://github.com/antoinezanardi/goat-it-api/commit/8ea099570ee02c28a950efbef26bbf846a67c5a2))
* **deps:** update node.js to v25.8.1 ([#555](https://github.com/antoinezanardi/goat-it-api/issues/555)) ([749cfb4](https://github.com/antoinezanardi/goat-it-api/commit/749cfb45c210464c55dc8eac7bca754bfc6eba98))
* **deps:** update node.js to v25.8.1 ([#557](https://github.com/antoinezanardi/goat-it-api/issues/557)) ([0c5560e](https://github.com/antoinezanardi/goat-it-api/commit/0c5560e3bd058d7b7b321afcb6c4d6403a70359d))
* **deps:** update oxlint monorepo to v1.55.0 ([#559](https://github.com/antoinezanardi/goat-it-api/issues/559)) ([4d41969](https://github.com/antoinezanardi/goat-it-api/commit/4d4196995c680d5fc951b2b923b3a39d7d667420))
* **deps:** update oxlint monorepo to v1.56.0 ([#570](https://github.com/antoinezanardi/goat-it-api/issues/570)) ([83962b8](https://github.com/antoinezanardi/goat-it-api/commit/83962b890b15d2275e436cbf9d75eee08c29970b))
* **deps:** update pnpm to v10.32.1 ([#551](https://github.com/antoinezanardi/goat-it-api/issues/551)) ([7bab1d7](https://github.com/antoinezanardi/goat-it-api/commit/7bab1d7e0139854966375680369c215d4ef4d3bb))
* **deps:** update pnpm/action-setup action to v5 ([#573](https://github.com/antoinezanardi/goat-it-api/issues/573)) ([ef1905d](https://github.com/antoinezanardi/goat-it-api/commit/ef1905d20a6ccef656961b14fa59388dff2cde58))
* **deps:** update typescript-eslint monorepo to ^8.57.1 ([#572](https://github.com/antoinezanardi/goat-it-api/issues/572)) ([8e8bccf](https://github.com/antoinezanardi/goat-it-api/commit/8e8bccfe4ce18573af465e4b524efe365808c8c4))
* **deps:** update vitest monorepo to ^4.1.0 ([#561](https://github.com/antoinezanardi/goat-it-api/issues/561)) ([87d7d94](https://github.com/antoinezanardi/goat-it-api/commit/87d7d94d009db5be3377cc79bc309ba6e961a256))
* **deps:** update vitest monorepo to ^4.1.1 ([#591](https://github.com/antoinezanardi/goat-it-api/issues/591)) ([307e05d](https://github.com/antoinezanardi/goat-it-api/commit/307e05d3f9c6084d7b9295b8c651023eb957b47b))
* **package:** allow package version to be the same when publishing ([#554](https://github.com/antoinezanardi/goat-it-api/issues/554)) ([cb7435e](https://github.com/antoinezanardi/goat-it-api/commit/cb7435e31a66c16a1a63032ebfc14163470ad09a))
* **package:** bump schema version to 0.0.6 ([#582](https://github.com/antoinezanardi/goat-it-api/issues/582)) ([29ab140](https://github.com/antoinezanardi/goat-it-api/commit/29ab1407d0947485159811678009cf454722cac3))

## [1.14.0](https://github.com/antoinezanardi/goat-it-api/compare/v1.13.0...v1.14.0) (2026-03-10)

### 🚀 Features

* **publish:** add workflow for automatic schema publishing to npm ([#548](https://github.com/antoinezanardi/goat-it-api/issues/548)) ([232e9fa](https://github.com/antoinezanardi/goat-it-api/commit/232e9fa1970e1e270af0aa35b956557dbee553d2))

### 🐛 Bug Fixes

* **deps:** update dependency axios to ^1.13.6 ([#506](https://github.com/antoinezanardi/goat-it-api/issues/506)) ([d8e616a](https://github.com/antoinezanardi/goat-it-api/commit/d8e616a9641deded9626955747eb97ebd31c285f))
* **deps:** update dependency fastify to ^5.8.0 ([#529](https://github.com/antoinezanardi/goat-it-api/issues/529)) ([d405a94](https://github.com/antoinezanardi/goat-it-api/commit/d405a9456b8826cee8607f8b68cec91eddbb9bdf))
* **deps:** update dependency fastify to ^5.8.1 ([#530](https://github.com/antoinezanardi/goat-it-api/issues/530)) ([507e50e](https://github.com/antoinezanardi/goat-it-api/commit/507e50e0002a60f9e39520884b934db8b6948883))
* **deps:** update dependency fastify to ^5.8.2 ([#538](https://github.com/antoinezanardi/goat-it-api/issues/538)) ([0371a25](https://github.com/antoinezanardi/goat-it-api/commit/0371a25259a82862dfd84dfce3309b12568a70fe))
* **deps:** update dependency mongoose to ^9.2.2 ([#494](https://github.com/antoinezanardi/goat-it-api/issues/494)) ([2713aee](https://github.com/antoinezanardi/goat-it-api/commit/2713aeefeed322f0879184ae47abe13357f3f0ba))
* **deps:** update dependency mongoose to ^9.2.3 ([#503](https://github.com/antoinezanardi/goat-it-api/issues/503)) ([ae1c767](https://github.com/antoinezanardi/goat-it-api/commit/ae1c76756648232fd2bb7db02aeefec68cc12b95))
* **deps:** update dependency mongoose to ^9.2.4 ([#521](https://github.com/antoinezanardi/goat-it-api/issues/521)) ([f1392d7](https://github.com/antoinezanardi/goat-it-api/commit/f1392d775e557c91579bdd4a42748e546e0cc819))
* **deps:** update dependency radashi to ^12.7.2 ([#496](https://github.com/antoinezanardi/goat-it-api/issues/496)) ([8c905db](https://github.com/antoinezanardi/goat-it-api/commit/8c905db40e5c602b6d6a06937dc2cb1175fbd497))
* **deps:** update nest monorepo to ^11.1.15 ([#516](https://github.com/antoinezanardi/goat-it-api/issues/516)) ([5a9df62](https://github.com/antoinezanardi/goat-it-api/commit/5a9df624e95312af686d0af2298bb823cd6fd198))
* **deps:** update nest monorepo to ^11.1.16 ([#531](https://github.com/antoinezanardi/goat-it-api/issues/531)) ([8106ebf](https://github.com/antoinezanardi/goat-it-api/commit/8106ebf89689e2d5584a4301b78a4d8cb4757648))
* **schemas:** preserve Zod inferred types in generated declaration files ([#520](https://github.com/antoinezanardi/goat-it-api/issues/520)) ([7f9ea19](https://github.com/antoinezanardi/goat-it-api/commit/7f9ea19a1edb4f6658c0ee9b77247fdb1e56e0f9))

### 🧹 Chore

* **deps:** update commitlint monorepo to ^20.4.3 ([#519](https://github.com/antoinezanardi/goat-it-api/issues/519)) ([563b26d](https://github.com/antoinezanardi/goat-it-api/commit/563b26dde213722f8bc42ee35f1e184ef5b74c65))
* **deps:** update dependency @cucumber/cucumber to ^12.7.0 ([#498](https://github.com/antoinezanardi/goat-it-api/issues/498)) ([161ed5c](https://github.com/antoinezanardi/goat-it-api/commit/161ed5ce02e68757a060ba8632c3ae01bd4b5453))
* **deps:** update dependency @eslint/config-inspector to ^1.5.0 ([#523](https://github.com/antoinezanardi/goat-it-api/issues/523)) ([5557829](https://github.com/antoinezanardi/goat-it-api/commit/5557829a39995a1aa88bec3cefd793525a40b4de))
* **deps:** update dependency @stylistic/eslint-plugin to ^5.10.0 ([#535](https://github.com/antoinezanardi/goat-it-api/issues/535)) ([5ca9328](https://github.com/antoinezanardi/goat-it-api/commit/5ca9328269cba2545f960e9e9ec7ca5ec2c457a5))
* **deps:** update dependency @swc/core to ^1.15.13 ([#491](https://github.com/antoinezanardi/goat-it-api/issues/491)) ([ecc8542](https://github.com/antoinezanardi/goat-it-api/commit/ecc8542a40ec0318b9cfed9e0f739e4704b37693))
* **deps:** update dependency @swc/core to ^1.15.17 ([#505](https://github.com/antoinezanardi/goat-it-api/issues/505)) ([4e50489](https://github.com/antoinezanardi/goat-it-api/commit/4e5048933a3decc65c6ac588e31f4b66d69e781a))
* **deps:** update dependency @swc/core to ^1.15.18 ([#510](https://github.com/antoinezanardi/goat-it-api/issues/510)) ([acde946](https://github.com/antoinezanardi/goat-it-api/commit/acde9466a95dda28a13a78271b58b005c1761aea))
* **deps:** update dependency @types/node to ^24.10.14 ([#500](https://github.com/antoinezanardi/goat-it-api/issues/500)) ([2f7654b](https://github.com/antoinezanardi/goat-it-api/commit/2f7654b529f975f40e554e682bfae5845a8dbbc8))
* **deps:** update dependency @types/node to ^24.10.15 ([#502](https://github.com/antoinezanardi/goat-it-api/issues/502)) ([0fc50e8](https://github.com/antoinezanardi/goat-it-api/commit/0fc50e857fa9e885e7f8ec59234d4462ffd0ccf7))
* **deps:** update dependency @types/node to ^24.11.0 ([#508](https://github.com/antoinezanardi/goat-it-api/issues/508)) ([dd3d255](https://github.com/antoinezanardi/goat-it-api/commit/dd3d25597a7201a75c4cc38147e9cbe27cc3183a))
* **deps:** update dependency @types/node to ^24.12.0 ([#533](https://github.com/antoinezanardi/goat-it-api/issues/533)) ([2feb10c](https://github.com/antoinezanardi/goat-it-api/commit/2feb10ca382bbdac7cc3bdc07bc07e1b3c635b4f))
* **deps:** update dependency @typescript/native-preview to v7.0.0-dev.20260306.1 ([#488](https://github.com/antoinezanardi/goat-it-api/issues/488)) ([ac1a332](https://github.com/antoinezanardi/goat-it-api/commit/ac1a332335f0d1f64a4fbee4d4235161db531816))
* **deps:** update dependency @typescript/native-preview to v7.0.0-dev.20260310.1 ([#537](https://github.com/antoinezanardi/goat-it-api/issues/537)) ([a0d64d3](https://github.com/antoinezanardi/goat-it-api/commit/a0d64d369be747cb9f1e1f7677c3451b0e65e691))
* **deps:** update dependency @vitest/eslint-plugin to ^1.6.10 ([#542](https://github.com/antoinezanardi/goat-it-api/issues/542)) ([9c70c9e](https://github.com/antoinezanardi/goat-it-api/commit/9c70c9e287880c4ab4668ed41066ca3e68210822))
* **deps:** update dependency conventional-changelog-conventionalcommits to ^9.2.0 ([#512](https://github.com/antoinezanardi/goat-it-api/issues/512)) ([155475e](https://github.com/antoinezanardi/goat-it-api/commit/155475e39f1aaf7a8a9185e50edc590714acb338))
* **deps:** update dependency conventional-changelog-conventionalcommits to ^9.3.0 ([#526](https://github.com/antoinezanardi/goat-it-api/issues/526)) ([b331eba](https://github.com/antoinezanardi/goat-it-api/commit/b331eba221a58c59c06db9853897c1da8fdd6336))
* **deps:** update dependency eslint to ^9.39.3 ([#490](https://github.com/antoinezanardi/goat-it-api/issues/490)) ([b6c0a06](https://github.com/antoinezanardi/goat-it-api/commit/b6c0a068f1769fdc16cee55723f63897ab3fdd52))
* **deps:** update dependency eslint to ^9.39.4 ([#536](https://github.com/antoinezanardi/goat-it-api/issues/536)) ([4a99a90](https://github.com/antoinezanardi/goat-it-api/commit/4a99a90a6b594053f0385746dd143918b43ede41))
* **deps:** update dependency expect to ^30.3.0 ([#545](https://github.com/antoinezanardi/goat-it-api/issues/545)) ([afcb60b](https://github.com/antoinezanardi/goat-it-api/commit/afcb60b8b7ff4c247e93042a3c5bc96a1cbdcf25))
* **deps:** update dependency lint-staged to ^16.3.0 ([#509](https://github.com/antoinezanardi/goat-it-api/issues/509)) ([67548f9](https://github.com/antoinezanardi/goat-it-api/commit/67548f918ccac7f379c1a27815a54239bf261922))
* **deps:** update dependency lint-staged to ^16.3.1 ([#511](https://github.com/antoinezanardi/goat-it-api/issues/511)) ([45b438a](https://github.com/antoinezanardi/goat-it-api/commit/45b438a0e96c6fcc0fee9404cb075c534911da07))
* **deps:** update dependency lint-staged to ^16.3.2 ([#518](https://github.com/antoinezanardi/goat-it-api/issues/518)) ([2f24146](https://github.com/antoinezanardi/goat-it-api/commit/2f241461d7435e59348588835be2332548ae4e91))
* **deps:** update dependency lint-staged to ^16.3.3 ([#547](https://github.com/antoinezanardi/goat-it-api/issues/547)) ([71140eb](https://github.com/antoinezanardi/goat-it-api/commit/71140eb3b8fe1c57c00576083c0ad2ba9c5391fb))
* **deps:** update dependency oxlint to ^1.52.0 ([#546](https://github.com/antoinezanardi/goat-it-api/issues/546)) ([9ccaff0](https://github.com/antoinezanardi/goat-it-api/commit/9ccaff0ba6ffc9784ed7968602c4d77963cae8c5))
* **deps:** update dependency oxlint-tsgolint to ^0.14.2 ([#489](https://github.com/antoinezanardi/goat-it-api/issues/489)) ([af9c7ef](https://github.com/antoinezanardi/goat-it-api/commit/af9c7ef5a0eea61af5e9b407bd6d56847b12b2e1))
* **deps:** update dependency oxlint-tsgolint to ^0.15.0 ([#497](https://github.com/antoinezanardi/goat-it-api/issues/497)) ([9fabfeb](https://github.com/antoinezanardi/goat-it-api/commit/9fabfeb55da2d4732425b657ce504755a0e3c4e6))
* **deps:** update dependency oxlint-tsgolint to ^0.16.0 ([#515](https://github.com/antoinezanardi/goat-it-api/issues/515)) ([de7ecc8](https://github.com/antoinezanardi/goat-it-api/commit/de7ecc882003104d1eb9e5fa3c8ce6e58c5668cf))
* **deps:** update dependency tsdown to ^0.21.0 ([#528](https://github.com/antoinezanardi/goat-it-api/issues/528)) ([b78acf0](https://github.com/antoinezanardi/goat-it-api/commit/b78acf09657e9f87f6d9cc9d5cbb0bc8a0ae3ded))
* **deps:** update dependency tsdown to ^0.21.1 ([#540](https://github.com/antoinezanardi/goat-it-api/issues/540)) ([2a5353b](https://github.com/antoinezanardi/goat-it-api/commit/2a5353bdcf3f876ec606c11c932a67c7233833f0))
* **deps:** update docker/build-push-action action to v7 ([#534](https://github.com/antoinezanardi/goat-it-api/issues/534)) ([6dcf742](https://github.com/antoinezanardi/goat-it-api/commit/6dcf742a32f4395ed9cc8a1a56229880fa186301))
* **deps:** update docker/login-action action to v4 ([#525](https://github.com/antoinezanardi/goat-it-api/issues/525)) ([fe9da63](https://github.com/antoinezanardi/goat-it-api/commit/fe9da6384fecc2657793b01badc6e12a1ebd32b0))
* **deps:** update docker/metadata-action action to v6 ([#532](https://github.com/antoinezanardi/goat-it-api/issues/532)) ([41d5c58](https://github.com/antoinezanardi/goat-it-api/commit/41d5c58ea0762a870d4b03923fadda2eaafdec85))
* **deps:** update docker/setup-buildx-action action to v4 ([#527](https://github.com/antoinezanardi/goat-it-api/issues/527)) ([da9e87d](https://github.com/antoinezanardi/goat-it-api/commit/da9e87d00ad87e2a587d4b2d804c06844a116f23))
* **deps:** update docker/setup-qemu-action action to v4 ([#524](https://github.com/antoinezanardi/goat-it-api/issues/524)) ([e67b282](https://github.com/antoinezanardi/goat-it-api/commit/e67b282b76d5fbd3d2d0a3108defcc099026182e))
* **deps:** update github artifact actions (major) ([#504](https://github.com/antoinezanardi/goat-it-api/issues/504)) ([fde9aaf](https://github.com/antoinezanardi/goat-it-api/commit/fde9aaf3a4eb07cb5c47d9f9911dd3211f3cb067))
* **deps:** update node.js to v25.7.0 ([#495](https://github.com/antoinezanardi/goat-it-api/issues/495)) ([1eb6d93](https://github.com/antoinezanardi/goat-it-api/commit/1eb6d93ff14dcfe5ad545ffb874df6021fb82f8d))
* **deps:** update node.js to v25.7.0 ([#499](https://github.com/antoinezanardi/goat-it-api/issues/499)) ([cbba3e0](https://github.com/antoinezanardi/goat-it-api/commit/cbba3e091ca9af96d8b95d0d6316e530f9cd88e9))
* **deps:** update node.js to v25.8.0 ([#517](https://github.com/antoinezanardi/goat-it-api/issues/517)) ([dc8b049](https://github.com/antoinezanardi/goat-it-api/commit/dc8b0490b55b5fcd29c02a1decbcb8bb26353aef))
* **deps:** update node.js to v25.8.0 ([#522](https://github.com/antoinezanardi/goat-it-api/issues/522)) ([04e3ec3](https://github.com/antoinezanardi/goat-it-api/commit/04e3ec3391566ec4691d0b1bf7ef33b0d1b3d32d))
* **deps:** update oxlint monorepo to v1.50.0 ([#485](https://github.com/antoinezanardi/goat-it-api/issues/485)) ([6babbb9](https://github.com/antoinezanardi/goat-it-api/commit/6babbb98c4a181596d1d21cc20ac145646ea09dc))
* **deps:** update oxlint monorepo to v1.51.0 ([#513](https://github.com/antoinezanardi/goat-it-api/issues/513)) ([e7b57f6](https://github.com/antoinezanardi/goat-it-api/commit/e7b57f657269b00b17b40a59196c235285139a7e))
* **deps:** update pnpm to v10.30.1 ([#486](https://github.com/antoinezanardi/goat-it-api/issues/486)) ([ffcc3c4](https://github.com/antoinezanardi/goat-it-api/commit/ffcc3c4d5ba6182bceab7a3f9c0f401f09d798b5))
* **deps:** update pnpm to v10.30.2 ([#493](https://github.com/antoinezanardi/goat-it-api/issues/493)) ([a9163cb](https://github.com/antoinezanardi/goat-it-api/commit/a9163cb410e97d30095ebe4f83b5da61b9db0695))
* **deps:** update pnpm to v10.30.3 ([#501](https://github.com/antoinezanardi/goat-it-api/issues/501)) ([48b5e05](https://github.com/antoinezanardi/goat-it-api/commit/48b5e05aa4ed9a2e292350dcf464500e37afb8fd))
* **deps:** update pnpm to v10.31.0 ([#539](https://github.com/antoinezanardi/goat-it-api/issues/539)) ([594595b](https://github.com/antoinezanardi/goat-it-api/commit/594595b3648b48308e63a33991f9b7c739495581))
* **deps:** update pnpm to v10.32.0 ([#544](https://github.com/antoinezanardi/goat-it-api/issues/544)) ([98092de](https://github.com/antoinezanardi/goat-it-api/commit/98092de23263b138546c8b01e901b6f721f74371))
* **deps:** update raven-actions/actionlint action to v2.1.2 ([#514](https://github.com/antoinezanardi/goat-it-api/issues/514)) ([b36f335](https://github.com/antoinezanardi/goat-it-api/commit/b36f335fefe21c6a5cdb53f56b45b4a52c97874b))
* **deps:** update stryker-js monorepo to ^9.6.0 ([#507](https://github.com/antoinezanardi/goat-it-api/issues/507)) ([3c05a2f](https://github.com/antoinezanardi/goat-it-api/commit/3c05a2f54807f30365cefad4964a696345a92079))
* **deps:** update typescript-eslint monorepo to ^8.56.1 ([#492](https://github.com/antoinezanardi/goat-it-api/issues/492)) ([fce6893](https://github.com/antoinezanardi/goat-it-api/commit/fce68930b933c38f32426e800d15a949d54dfb5c))
* **deps:** update typescript-eslint monorepo to ^8.57.0 ([#543](https://github.com/antoinezanardi/goat-it-api/issues/543)) ([8c60d40](https://github.com/antoinezanardi/goat-it-api/commit/8c60d4060a2b0bd0fe741aa3b95293bef7d8aab7))
* **package:** add repository information to schemas package.json ([b0cc10e](https://github.com/antoinezanardi/goat-it-api/commit/b0cc10ebff54f69ca869dc20fb7e5b7418b319fe))
* **package:** bump version to 0.0.4 ([0538258](https://github.com/antoinezanardi/goat-it-api/commit/0538258c7e5dec837260d93e2a426406c446e5b2))

## [1.13.0](https://github.com/antoinezanardi/goat-it-api/compare/v1.12.0...v1.13.0) (2026-02-19)

### 🚀 Features

* **question-theme-assignment:** implement theme removal from question ([#426](https://github.com/antoinezanardi/goat-it-api/issues/426)) ([75bbe15](https://github.com/antoinezanardi/goat-it-api/commit/75bbe155ad2000c472bf8b4999e19908aa551af0))
* **question:** add category to question ([#480](https://github.com/antoinezanardi/goat-it-api/issues/480)) ([130ccf4](https://github.com/antoinezanardi/goat-it-api/commit/130ccf4d2e1c79baf6ac2a334b6376dc603a6ebc))
* **schemas:** add initial schemas package with build and install scripts ([#442](https://github.com/antoinezanardi/goat-it-api/issues/442)) ([68c3067](https://github.com/antoinezanardi/goat-it-api/commit/68c3067d497961d1ee1fe520e5186f2b301d5767))

### 🐛 Bug Fixes

* **deps:** update dependency @nestjs/config to ^4.0.3 ([#438](https://github.com/antoinezanardi/goat-it-api/issues/438)) ([87c521d](https://github.com/antoinezanardi/goat-it-api/commit/87c521d429f9ec56ab58d9d333d7c9b63731bb1c))
* **deps:** update dependency @nestjs/core to ^11.1.13 ([#435](https://github.com/antoinezanardi/goat-it-api/issues/435)) ([bd74c35](https://github.com/antoinezanardi/goat-it-api/commit/bd74c3508ef5c8814c6d14158d097c35f0a4ff38))
* **deps:** update dependency @nestjs/swagger to ^11.2.6 ([#439](https://github.com/antoinezanardi/goat-it-api/issues/439)) ([337b6a9](https://github.com/antoinezanardi/goat-it-api/commit/337b6a99ff2353863336ba159d9a3a327f43e98e))
* **deps:** update dependency @nestjs/terminus to ^11.1.1 ([#479](https://github.com/antoinezanardi/goat-it-api/issues/479)) ([0c892c2](https://github.com/antoinezanardi/goat-it-api/commit/0c892c2b9f37ff90269076738914bf76c36d89b5))
* **deps:** update dependency axios to ^1.13.5 ([#451](https://github.com/antoinezanardi/goat-it-api/issues/451)) ([5a9bf59](https://github.com/antoinezanardi/goat-it-api/commit/5a9bf59428546cac735add764377fdfff7d81ece))
* **deps:** update dependency fastify to ^5.7.4 ([#431](https://github.com/antoinezanardi/goat-it-api/issues/431)) ([77af51f](https://github.com/antoinezanardi/goat-it-api/commit/77af51fc9d7ac279bcfa1b5bbef6737b709c6f02))
* **deps:** update dependency mongoose to ^9.1.6 ([#440](https://github.com/antoinezanardi/goat-it-api/issues/440)) ([63a917b](https://github.com/antoinezanardi/goat-it-api/commit/63a917bf6f268845e43dfa94386cb8cf1a21f5ad))
* **deps:** update dependency mongoose to ^9.2.0 ([#456](https://github.com/antoinezanardi/goat-it-api/issues/456)) ([2b707fd](https://github.com/antoinezanardi/goat-it-api/commit/2b707fd07174da1ce0fceaec23817c5ad33beb75))
* **deps:** update dependency mongoose to ^9.2.1 ([#464](https://github.com/antoinezanardi/goat-it-api/issues/464)) ([28309dc](https://github.com/antoinezanardi/goat-it-api/commit/28309dc70757a419ab0375bfa731acc5101dc6b5))
* **deps:** update dependency nestjs-pino to ^4.6.0 ([#478](https://github.com/antoinezanardi/goat-it-api/issues/478)) ([be0ed58](https://github.com/antoinezanardi/goat-it-api/commit/be0ed58c8767c4f10e7a00eb6f4e9d0d2da13933))
* **deps:** update dependency type-fest to ^5.4.4 ([#452](https://github.com/antoinezanardi/goat-it-api/issues/452)) ([7b9fa53](https://github.com/antoinezanardi/goat-it-api/commit/7b9fa53970e57c52fc1e1e10851e07301cf08464))
* **deps:** update nest monorepo ([#476](https://github.com/antoinezanardi/goat-it-api/issues/476)) ([13bf019](https://github.com/antoinezanardi/goat-it-api/commit/13bf0190c24a7e872d485aa99740bad0421f7313))
* **deps:** update nest monorepo to ^11.1.13 ([#434](https://github.com/antoinezanardi/goat-it-api/issues/434)) ([4e229d7](https://github.com/antoinezanardi/goat-it-api/commit/4e229d7570eb8daaced6391b5cf0839663b75b13))

### 🔩 Refactor

* split DTO files into separate schema and class files ([#437](https://github.com/antoinezanardi/goat-it-api/issues/437)) ([845dd46](https://github.com/antoinezanardi/goat-it-api/commit/845dd4666a2b531a4b11ee239462aed40e636b0a))
* **use-cases:** rename validation methods for clarity ([#429](https://github.com/antoinezanardi/goat-it-api/issues/429)) ([68ea69b](https://github.com/antoinezanardi/goat-it-api/commit/68ea69bc168a30b532e41a41900676ce6c7ba056))

### 🧹 Chore

* **deps:** update commitlint monorepo to ^20.4.1 ([#427](https://github.com/antoinezanardi/goat-it-api/issues/427)) ([24e823c](https://github.com/antoinezanardi/goat-it-api/commit/24e823c7c953f575c171a2cc9c5131cd54d4869f))
* **deps:** update commitlint monorepo to ^20.4.2 ([#481](https://github.com/antoinezanardi/goat-it-api/issues/481)) ([b2248f1](https://github.com/antoinezanardi/goat-it-api/commit/b2248f1f571348dc209f97acc976e0cb768480f7))
* **deps:** update dependency @faker-js/faker to ^10.3.0 ([#446](https://github.com/antoinezanardi/goat-it-api/issues/446)) ([2f87831](https://github.com/antoinezanardi/goat-it-api/commit/2f8783172539008cf2ebe63e1c5d6dbccc7ed18f))
* **deps:** update dependency @stylistic/eslint-plugin to ^5.8.0 ([#453](https://github.com/antoinezanardi/goat-it-api/issues/453)) ([6a0c640](https://github.com/antoinezanardi/goat-it-api/commit/6a0c640fe4ac3f162e531fa2eaab56f574988c6d))
* **deps:** update dependency @stylistic/eslint-plugin to ^5.9.0 ([#483](https://github.com/antoinezanardi/goat-it-api/issues/483)) ([b25bc01](https://github.com/antoinezanardi/goat-it-api/commit/b25bc01339048928550857de861d5a863921dbbe))
* **deps:** update dependency @swc/cli to ^0.8.0 ([#445](https://github.com/antoinezanardi/goat-it-api/issues/445)) ([1ded284](https://github.com/antoinezanardi/goat-it-api/commit/1ded284340bc211926c8c595cbc5f26af08b27a9))
* **deps:** update dependency @types/node to ^24.10.10 ([#432](https://github.com/antoinezanardi/goat-it-api/issues/432)) ([15a737c](https://github.com/antoinezanardi/goat-it-api/commit/15a737c91ce5dca9344b80b0d4b63a8e7635cf8b))
* **deps:** update dependency @types/node to ^24.10.11 ([#443](https://github.com/antoinezanardi/goat-it-api/issues/443)) ([38847bf](https://github.com/antoinezanardi/goat-it-api/commit/38847bf633c1d3c0b483c8a37786fcf3b4bac7eb))
* **deps:** update dependency @types/node to ^24.10.12 ([#449](https://github.com/antoinezanardi/goat-it-api/issues/449)) ([85db2cc](https://github.com/antoinezanardi/goat-it-api/commit/85db2cc7e815204f746f5539f2e2ee4c83647335))
* **deps:** update dependency @types/node to ^24.10.13 ([#457](https://github.com/antoinezanardi/goat-it-api/issues/457)) ([ae3272f](https://github.com/antoinezanardi/goat-it-api/commit/ae3272ff6b2698a3d28d00894c5dfcbd2cc6f361))
* **deps:** update dependency @typescript/native-preview to v7.0.0-dev.20260201.1 ([#408](https://github.com/antoinezanardi/goat-it-api/issues/408)) ([a15751a](https://github.com/antoinezanardi/goat-it-api/commit/a15751a23263ea864d9bdedbf78015b8ffb8805d))
* **deps:** update dependency @typescript/native-preview to v7.0.0-dev.20260219.1 ([#425](https://github.com/antoinezanardi/goat-it-api/issues/425)) ([2e5f76c](https://github.com/antoinezanardi/goat-it-api/commit/2e5f76c596cbb1aa13cb3c2c95503258f16a1263))
* **deps:** update dependency @vitest/eslint-plugin to ^1.6.7 ([#455](https://github.com/antoinezanardi/goat-it-api/issues/455)) ([cba44a8](https://github.com/antoinezanardi/goat-it-api/commit/cba44a848e67daad5c49e3d867be9def5b014553))
* **deps:** update dependency @vitest/eslint-plugin to ^1.6.9 ([#470](https://github.com/antoinezanardi/goat-it-api/issues/470)) ([9409d2d](https://github.com/antoinezanardi/goat-it-api/commit/9409d2d988b7576adce8cde3f30ac7bbba7e4bb9))
* **deps:** update dependency dotenv to ^17.2.4 ([#444](https://github.com/antoinezanardi/goat-it-api/issues/444)) ([1112a4a](https://github.com/antoinezanardi/goat-it-api/commit/1112a4ac6b64b903b15ff3f3a0a0b7a818a52722))
* **deps:** update dependency dotenv to ^17.3.1 ([#468](https://github.com/antoinezanardi/goat-it-api/issues/468)) ([72b9279](https://github.com/antoinezanardi/goat-it-api/commit/72b927969acc885ddf27e26642c73f0594c059de))
* **deps:** update dependency eslint to v10 ([#447](https://github.com/antoinezanardi/goat-it-api/issues/447)) ([33c8e45](https://github.com/antoinezanardi/goat-it-api/commit/33c8e4573129f9024c075b2540dcae61c4692a5d))
* **deps:** update dependency eslint-plugin-unicorn to v63 ([#461](https://github.com/antoinezanardi/goat-it-api/issues/461)) ([96de689](https://github.com/antoinezanardi/goat-it-api/commit/96de6899d81f27daa812bfbfd7375099f51a9cca))
* **deps:** update dependency oxlint to ^1.47.0 ([#466](https://github.com/antoinezanardi/goat-it-api/issues/466)) ([94074c0](https://github.com/antoinezanardi/goat-it-api/commit/94074c089af9cf14e70da2b04423c02de7c95f44))
* **deps:** update dependency oxlint-tsgolint to ^0.11.5 ([#450](https://github.com/antoinezanardi/goat-it-api/issues/450)) ([1408c25](https://github.com/antoinezanardi/goat-it-api/commit/1408c25a4eef62102b21764f477a6e7771ac1258))
* **deps:** update dependency oxlint-tsgolint to ^0.12.0 ([#462](https://github.com/antoinezanardi/goat-it-api/issues/462)) ([a9e6ed0](https://github.com/antoinezanardi/goat-it-api/commit/a9e6ed0a7c82fb3a10bda8213b4c10d2d55595e5))
* **deps:** update dependency oxlint-tsgolint to ^0.12.1 ([#465](https://github.com/antoinezanardi/goat-it-api/issues/465)) ([03f5711](https://github.com/antoinezanardi/goat-it-api/commit/03f5711c91f7f32364f1769d4713c953edb23a7c))
* **deps:** update dependency oxlint-tsgolint to ^0.12.2 ([#469](https://github.com/antoinezanardi/goat-it-api/issues/469)) ([db8f267](https://github.com/antoinezanardi/goat-it-api/commit/db8f267cd5bff5cdc4428c5603e3c33f5d3666d3))
* **deps:** update dependency oxlint-tsgolint to ^0.13.0 ([#471](https://github.com/antoinezanardi/goat-it-api/issues/471)) ([73288f9](https://github.com/antoinezanardi/goat-it-api/commit/73288f9764f233ca38da7855063dbba6ccbbed13))
* **deps:** update dependency oxlint-tsgolint to ^0.14.0 ([#474](https://github.com/antoinezanardi/goat-it-api/issues/474)) ([ded77f1](https://github.com/antoinezanardi/goat-it-api/commit/ded77f1c3d71e7da479f52f3bd09f106dd793275))
* **deps:** update dependency oxlint-tsgolint to ^0.14.1 ([#482](https://github.com/antoinezanardi/goat-it-api/issues/482)) ([8adf444](https://github.com/antoinezanardi/goat-it-api/commit/8adf4448ee4c7be26a1b1446a51ed5720124f34a))
* **deps:** update dependency rimraf to ^6.1.3 ([#472](https://github.com/antoinezanardi/goat-it-api/issues/472)) ([6ef9812](https://github.com/antoinezanardi/goat-it-api/commit/6ef98129f5d189b579b229ea6b4602c519b21f7b))
* **deps:** update mongo docker tag to v8.2.5 ([#459](https://github.com/antoinezanardi/goat-it-api/issues/459)) ([cffe428](https://github.com/antoinezanardi/goat-it-api/commit/cffe4280b548c2090dec17df40e681194f4af8f2))
* **deps:** update node.js to v25.6.0 ([#433](https://github.com/antoinezanardi/goat-it-api/issues/433)) ([ada856b](https://github.com/antoinezanardi/goat-it-api/commit/ada856b8b5e307d32ccb3f002e72e1c0721222e7))
* **deps:** update node.js to v25.6.0 ([#436](https://github.com/antoinezanardi/goat-it-api/issues/436)) ([db58d4e](https://github.com/antoinezanardi/goat-it-api/commit/db58d4ed12d889cd595aaafb680de06ca13c590c))
* **deps:** update node.js to v25.6.1 ([#458](https://github.com/antoinezanardi/goat-it-api/issues/458)) ([8d0f52a](https://github.com/antoinezanardi/goat-it-api/commit/8d0f52a88331c587577e0c5974a50cc1ee7ad88b))
* **deps:** update node.js to v25.6.1 ([#467](https://github.com/antoinezanardi/goat-it-api/issues/467)) ([20c1d1b](https://github.com/antoinezanardi/goat-it-api/commit/20c1d1b4e01d55b74dbe9f35c21bc800a5d015f4))
* **deps:** update oxlint monorepo to v1.43.0 ([#428](https://github.com/antoinezanardi/goat-it-api/issues/428)) ([e4c0114](https://github.com/antoinezanardi/goat-it-api/commit/e4c01148d0e779e94be4753759d787c85183a95a))
* **deps:** update oxlint monorepo to v1.46.0 ([#460](https://github.com/antoinezanardi/goat-it-api/issues/460)) ([55e0795](https://github.com/antoinezanardi/goat-it-api/commit/55e079565952c47b4337ea6868fcfde89dd27f50))
* **deps:** update oxlint monorepo to v1.48.0 ([#473](https://github.com/antoinezanardi/goat-it-api/issues/473)) ([173c829](https://github.com/antoinezanardi/goat-it-api/commit/173c82969189dc8c9098a0b8d5ffebe700afef60))
* **deps:** update pnpm to v10.29.2 ([#448](https://github.com/antoinezanardi/goat-it-api/issues/448)) ([0a960ef](https://github.com/antoinezanardi/goat-it-api/commit/0a960efc4e8a19ddea05f7ea08b58a4388bb1576))
* **deps:** update pnpm to v10.29.3 ([#463](https://github.com/antoinezanardi/goat-it-api/issues/463)) ([5576074](https://github.com/antoinezanardi/goat-it-api/commit/55760749931a780cf018f55812e4a9f50dddf5b0))
* **deps:** update pnpm to v10.30.0 ([#477](https://github.com/antoinezanardi/goat-it-api/issues/477)) ([7e96155](https://github.com/antoinezanardi/goat-it-api/commit/7e96155064a0761ff172432455b0c89d8ae6ced5))
* **deps:** update stryker-js monorepo to ^9.5.1 ([#430](https://github.com/antoinezanardi/goat-it-api/issues/430)) ([2e373a0](https://github.com/antoinezanardi/goat-it-api/commit/2e373a038da0598d9e2dbe59ddd2dd11f2d8e2ef))
* **deps:** update typescript-eslint monorepo to ^8.55.0 ([#454](https://github.com/antoinezanardi/goat-it-api/issues/454)) ([4bee8cc](https://github.com/antoinezanardi/goat-it-api/commit/4bee8cc2e5024b3acce3d4258c5111547a255eac))
* **deps:** update typescript-eslint monorepo to ^8.56.0 ([#475](https://github.com/antoinezanardi/goat-it-api/issues/475)) ([4c54577](https://github.com/antoinezanardi/goat-it-api/commit/4c54577944a86a97ce9f80d277848ed601323e9f))
* **tests:** harmonize unit tests based on conventions ([#441](https://github.com/antoinezanardi/goat-it-api/issues/441)) ([7f31c99](https://github.com/antoinezanardi/goat-it-api/commit/7f31c998a4282f961e334cdd17d0ccff87058442))

## [1.12.0](https://github.com/antoinezanardi/goat-it-api/compare/v1.11.0...v1.12.0) (2026-02-01)

### 🚀 Features

* **bruno:** add initial collection and request definitions ([#404](https://github.com/antoinezanardi/goat-it-api/issues/404)) ([bcebe3f](https://github.com/antoinezanardi/goat-it-api/commit/bcebe3f1712d489f883249f9caad3aa2c49805f1))
* capture app logs in-memory for failed acceptance tests ([#388](https://github.com/antoinezanardi/goat-it-api/issues/388)) ([7ef044f](https://github.com/antoinezanardi/goat-it-api/commit/7ef044f6b087d3caef79a67f486954c4c1f9c5a5))
* **mongoose:** implement localized text schemas for questions and themes ([#415](https://github.com/antoinezanardi/goat-it-api/issues/415)) ([b4661fb](https://github.com/antoinezanardi/goat-it-api/commit/b4661fbbc64dc6884afb210708b510e5a82f61c5))
* **opencode:** add basic configuration files and commands ([#377](https://github.com/antoinezanardi/goat-it-api/issues/377)) ([5a84214](https://github.com/antoinezanardi/goat-it-api/commit/5a84214f8d9ae58a56000de91cb934203567b30a))
* **question-theme-assignment:** implement theme assignment logic ([#421](https://github.com/antoinezanardi/goat-it-api/issues/421)) ([773677b](https://github.com/antoinezanardi/goat-it-api/commit/773677b01d99732bbd95a68653be94b4d33da02c))
* **question-theme:** prevent creation of question with archived theme ([#419](https://github.com/antoinezanardi/goat-it-api/issues/419)) ([22eefef](https://github.com/antoinezanardi/goat-it-api/commit/22eefef7009e6c998e5b2e3aedde2f8b83491c07))
* **question:** add archive functionality for questions ([#412](https://github.com/antoinezanardi/goat-it-api/issues/412)) ([dc6264b](https://github.com/antoinezanardi/goat-it-api/commit/dc6264b8913908734cd21c531da56136b30f1add))
* **question:** implement question creation ([#381](https://github.com/antoinezanardi/goat-it-api/issues/381)) ([19e8bfb](https://github.com/antoinezanardi/goat-it-api/commit/19e8bfb14e37e490fbf5dcbc4df0fa52592bd5ae))

### 🐛 Bug Fixes

* **deps:** update dependency axios to ^1.13.3 ([#389](https://github.com/antoinezanardi/goat-it-api/issues/389)) ([0d77db7](https://github.com/antoinezanardi/goat-it-api/commit/0d77db72900217e6fe1af89c46890ca7d03bdb16))
* **deps:** update dependency axios to ^1.13.4 ([#405](https://github.com/antoinezanardi/goat-it-api/issues/405)) ([7d0a736](https://github.com/antoinezanardi/goat-it-api/commit/7d0a736fa12cf12d519ea4c633e67aa5c3cc665e))
* **deps:** update dependency fastify to ^5.7.2 ([#393](https://github.com/antoinezanardi/goat-it-api/issues/393)) ([174a2e3](https://github.com/antoinezanardi/goat-it-api/commit/174a2e36a16f318090c1d5e13a2a3020ea0aec9b))
* **deps:** update dependency fastify to ^5.7.2 ([#395](https://github.com/antoinezanardi/goat-it-api/issues/395)) ([589dbe0](https://github.com/antoinezanardi/goat-it-api/commit/589dbe0d6b96b05a36b93bab3e877cc133ff0773))
* **deps:** update dependency mongoose to ^9.1.5 ([#379](https://github.com/antoinezanardi/goat-it-api/issues/379)) ([ca03f78](https://github.com/antoinezanardi/goat-it-api/commit/ca03f78b42c6fe347a538f136911e9ae57e0db12))
* **env:** change MONGODB_HOST validation to accept hostnames ([#397](https://github.com/antoinezanardi/goat-it-api/issues/397)) ([e70b9eb](https://github.com/antoinezanardi/goat-it-api/commit/e70b9eb18fc0f994574261334e6b104d5f7a7f3a))
* **mongoose:** correct patch on array of items ([#409](https://github.com/antoinezanardi/goat-it-api/issues/409)) ([037769f](https://github.com/antoinezanardi/goat-it-api/commit/037769fcf87958f1bfe48032f503ead950c08547))

### 📖 Docs

* **architecture:** add project architecture overview and guidelines ([#402](https://github.com/antoinezanardi/goat-it-api/issues/402)) ([edaec67](https://github.com/antoinezanardi/goat-it-api/commit/edaec678463e015c2711e44ada75d687e46406b7))
* **faketories:** add documentation for test data factories ([#387](https://github.com/antoinezanardi/goat-it-api/issues/387)) ([159f01e](https://github.com/antoinezanardi/goat-it-api/commit/159f01e497910f47dca90794c1cfe8728f21e0f8))
* **faketories:** enhance create-faketory documentation with guidelines ([#392](https://github.com/antoinezanardi/goat-it-api/issues/392)) ([9842e4f](https://github.com/antoinezanardi/goat-it-api/commit/9842e4f00f5a3ce89358bc851439a2ca85ea505f))
* **mocks:** add command and documentation ([#391](https://github.com/antoinezanardi/goat-it-api/issues/391)) ([6086bd5](https://github.com/antoinezanardi/goat-it-api/commit/6086bd5beb82cc22292ccc4cdbb200b96588b976))
* standardize markdown syntax, add domain patterns to ARCHITECTURE.md, and improve cross-references ([#423](https://github.com/antoinezanardi/goat-it-api/issues/423)) ([5ea1bd1](https://github.com/antoinezanardi/goat-it-api/commit/5ea1bd12505ab7574d146a47ed227a10fdb82ee9))
* **unit-tests:** add comprehensive unit testing guidelines ([#422](https://github.com/antoinezanardi/goat-it-api/issues/422)) ([39441a7](https://github.com/antoinezanardi/goat-it-api/commit/39441a703395a5968e7f1e1f45eeaefe71702a5d))

### 🔩 Refactor

* **acceptance-tests:** reorganize setup helpers and logging functions ([#399](https://github.com/antoinezanardi/goat-it-api/issues/399)) ([5726c44](https://github.com/antoinezanardi/goat-it-api/commit/5726c444b178df3eb6a08dfb52664c859ab8712a))
* rename FindAll to Find throughout codebase ([#386](https://github.com/antoinezanardi/goat-it-api/issues/386)) ([c85ced8](https://github.com/antoinezanardi/goat-it-api/commit/c85ced8fbe7a8c088186a7bdc13317d39eedcf52))

### 🔁 CI

* **deploy:** add workflows for production and preproduction deployments ([#394](https://github.com/antoinezanardi/goat-it-api/issues/394)) ([0204e5f](https://github.com/antoinezanardi/goat-it-api/commit/0204e5fff17ecf21894c290d57c67d132dac0918))
* **deploy:** enhance SSH setup ([#396](https://github.com/antoinezanardi/goat-it-api/issues/396)) ([c6c64e8](https://github.com/antoinezanardi/goat-it-api/commit/c6c64e861486f74178e795ac581a0cccfdfdaa11))

### 🧹 Chore

* **deps:** update commitlint monorepo to ^20.4.0 ([#414](https://github.com/antoinezanardi/goat-it-api/issues/414)) ([54ec535](https://github.com/antoinezanardi/goat-it-api/commit/54ec535ac577fe562344b25eb81c4a246767d0e0))
* **deps:** update dependency @cucumber/cucumber to ^12.6.0 ([#382](https://github.com/antoinezanardi/goat-it-api/issues/382)) ([26e0b81](https://github.com/antoinezanardi/goat-it-api/commit/26e0b81d6428b136280730003030a02c0a8e632d))
* **deps:** update dependency @stylistic/eslint-plugin to ^5.7.1 ([#385](https://github.com/antoinezanardi/goat-it-api/issues/385)) ([ae8afff](https://github.com/antoinezanardi/goat-it-api/commit/ae8afff6c7fa049bfa725146923ff25679557f31))
* **deps:** update dependency @swc/core to ^1.15.11 ([#407](https://github.com/antoinezanardi/goat-it-api/issues/407)) ([8d7d25c](https://github.com/antoinezanardi/goat-it-api/commit/8d7d25ced5218bd4ba62fa33d0cd1d4423dd9b84))
* **deps:** update dependency @typescript/native-preview to v7.0.0-dev.20260127.1 ([#347](https://github.com/antoinezanardi/goat-it-api/issues/347)) ([90e2bf4](https://github.com/antoinezanardi/goat-it-api/commit/90e2bf4a92ded0fb86feeb18fb97ae6941e2913d))
* **deps:** update dependency oxlint-tsgolint to ^0.11.2 ([#390](https://github.com/antoinezanardi/goat-it-api/issues/390)) ([6a2912c](https://github.com/antoinezanardi/goat-it-api/commit/6a2912ce9e62885c19ec8d29474274958f559ca6))
* **deps:** update dependency oxlint-tsgolint to ^0.11.3 ([#410](https://github.com/antoinezanardi/goat-it-api/issues/410)) ([7a875d7](https://github.com/antoinezanardi/goat-it-api/commit/7a875d740b7b0b8c4511e5e32a033c25c2985fa6))
* **deps:** update dependency oxlint-tsgolint to ^0.11.4 ([#416](https://github.com/antoinezanardi/goat-it-api/issues/416)) ([da983a3](https://github.com/antoinezanardi/goat-it-api/commit/da983a3c0ab9fef9d83c7d4057647a980197710f))
* **deps:** update dependency semantic-release to ^25.0.3 ([#418](https://github.com/antoinezanardi/goat-it-api/issues/418)) ([7a5caf4](https://github.com/antoinezanardi/goat-it-api/commit/7a5caf465eb896823267c2904132d79b355b973c))
* **deps:** update dependency type-fest to ^5.4.2 ([#403](https://github.com/antoinezanardi/goat-it-api/issues/403)) ([3d4c79d](https://github.com/antoinezanardi/goat-it-api/commit/3d4c79da506ae344db957b604c09bf3ce3171d48))
* **deps:** update dependency type-fest to ^5.4.3 ([#420](https://github.com/antoinezanardi/goat-it-api/issues/420)) ([8d1661b](https://github.com/antoinezanardi/goat-it-api/commit/8d1661be7c7773cf0a777262d69599eff893347a))
* **deps:** update dependency zod to ^4.3.6 ([#383](https://github.com/antoinezanardi/goat-it-api/issues/383)) ([d9428f9](https://github.com/antoinezanardi/goat-it-api/commit/d9428f9955e51624fb226d7c67c77e6672f787fa))
* **deps:** update mongo docker tag to v8.2.4 ([#411](https://github.com/antoinezanardi/goat-it-api/issues/411)) ([2e6dbf4](https://github.com/antoinezanardi/goat-it-api/commit/2e6dbf4a7159cd064d82b150b734a1af4e8265e5))
* **deps:** update node.js to v25.4.0 ([#380](https://github.com/antoinezanardi/goat-it-api/issues/380)) ([09ee15c](https://github.com/antoinezanardi/goat-it-api/commit/09ee15cfd2682e997efff9bafbf4afe3153d5e6a))
* **deps:** update node.js to v25.5.0 ([#401](https://github.com/antoinezanardi/goat-it-api/issues/401)) ([ce01150](https://github.com/antoinezanardi/goat-it-api/commit/ce0115023551dc2240e82057de79c31648994492))
* **deps:** update node.js to v25.5.0 ([#406](https://github.com/antoinezanardi/goat-it-api/issues/406)) ([4a1df57](https://github.com/antoinezanardi/goat-it-api/commit/4a1df571b6f20b585c6b6fdbdcee53779895adfa))
* **deps:** update oxlint monorepo to v1.42.0 ([#349](https://github.com/antoinezanardi/goat-it-api/issues/349)) ([7493190](https://github.com/antoinezanardi/goat-it-api/commit/7493190bd97622d16031e22a72e5a120a63d08d1))
* **deps:** update pnpm to v10.28.2 ([#398](https://github.com/antoinezanardi/goat-it-api/issues/398)) ([3873ebc](https://github.com/antoinezanardi/goat-it-api/commit/3873ebc6339dd8aea9940f044d4eb6a9260b8919))
* **deps:** update raven-actions/actionlint action to v2.1.1 ([#413](https://github.com/antoinezanardi/goat-it-api/issues/413)) ([eac4f6c](https://github.com/antoinezanardi/goat-it-api/commit/eac4f6c44464fb9bcb9680774cba7391d2125762))
* **deps:** update stryker-js monorepo to ^9.5.0 ([#417](https://github.com/antoinezanardi/goat-it-api/issues/417)) ([e2cfd69](https://github.com/antoinezanardi/goat-it-api/commit/e2cfd694cbb20c74944349b07bffd14b5302c50a))
* **deps:** update typescript-eslint monorepo to ^8.54.0 ([#400](https://github.com/antoinezanardi/goat-it-api/issues/400)) ([e31003e](https://github.com/antoinezanardi/goat-it-api/commit/e31003ef356960903ae4483ff3b476f510593411))
* **deps:** update vitest monorepo to ^4.0.18 ([#384](https://github.com/antoinezanardi/goat-it-api/issues/384)) ([1f89dfb](https://github.com/antoinezanardi/goat-it-api/commit/1f89dfbf141e35763169055eb997afa47c31c5eb))

## [1.11.0](https://github.com/antoinezanardi/goat-it-api/compare/v1.10.0...v1.11.0) (2026-01-20)

### 🚀 Features

* **acceptance:** enhance fixture system ([#350](https://github.com/antoinezanardi/goat-it-api/issues/350)) ([24dda8f](https://github.com/antoinezanardi/goat-it-api/commit/24dda8f7e38686d2176a2efc2843016c86a62f4e))
* add mockByRules helper to eliminate conditional logic in test mocks ([#345](https://github.com/antoinezanardi/goat-it-api/issues/345)) ([50616a3](https://github.com/antoinezanardi/goat-it-api/commit/50616a3de7ac12493d78b80f46ed3237320ac174))
* **admin-question:** implement find question by ID ([#371](https://github.com/antoinezanardi/goat-it-api/issues/371)) ([e7f3885](https://github.com/antoinezanardi/goat-it-api/commit/e7f3885754db960ba2a2829404ba285247a20390)), closes [/#diff-62deeec46a4b7cace0e118b2c0b8f6fd74e60b0171c80e3e20aa068d0d0a56a1R1-R14](https://github.com/antoinezanardi///issues/diff-62deeec46a4b7cace0e118b2c0b8f6fd74e60b0171c80e3e20aa068d0d0a56a1R1-R14) [/#diff-64f2359a56499b659e19458b9ccd6727f14bc924775c8bab3989bfebc2fa2448R1-R13](https://github.com/antoinezanardi///issues/diff-64f2359a56499b659e19458b9ccd6727f14bc924775c8bab3989bfebc2fa2448R1-R13)
* **admin-question:** list questions for backend ([#369](https://github.com/antoinezanardi/goat-it-api/issues/369)) ([c69d9be](https://github.com/antoinezanardi/goat-it-api/commit/c69d9be95296a5199bfb9ed1b24ec96bc46c0433))
* **auth:** implement API key management and validation ([#310](https://github.com/antoinezanardi/goat-it-api/issues/310)) ([91ecd15](https://github.com/antoinezanardi/goat-it-api/commit/91ecd15ecaa2b9252cf3c88ddc356615086f6775))
* **question:** add questions controller to fetch questions with themes ([#336](https://github.com/antoinezanardi/goat-it-api/issues/336)) ([f967319](https://github.com/antoinezanardi/goat-it-api/commit/f9673191810a8fbcce54829fb97b51a04204089b))
* **question:** implement DTO and entities ([#326](https://github.com/antoinezanardi/goat-it-api/issues/326)) ([b7f931c](https://github.com/antoinezanardi/goat-it-api/commit/b7f931c0131f76d590f3ab251459b7c7fe2cc4cf))
* **question:** implement get question by ID ([#365](https://github.com/antoinezanardi/goat-it-api/issues/365)) ([d5964bf](https://github.com/antoinezanardi/goat-it-api/commit/d5964bfb384d27f2fe559d0cdd78f2992040b138))

### 🐛 Bug Fixes

* **deps:** update dependency @nestjs/swagger to ^11.2.4 ([#333](https://github.com/antoinezanardi/goat-it-api/issues/333)) ([65754b1](https://github.com/antoinezanardi/goat-it-api/commit/65754b110c1312ec956f5f2ae17cd0b3ec9bd95f))
* **deps:** update dependency @nestjs/swagger to ^11.2.5 ([#356](https://github.com/antoinezanardi/goat-it-api/issues/356)) ([18bd750](https://github.com/antoinezanardi/goat-it-api/commit/18bd750428b4fb4c522470be8f6f64b121f424be))
* **deps:** update dependency fastify to ^5.7.0 ([#361](https://github.com/antoinezanardi/goat-it-api/issues/361)) ([32b8151](https://github.com/antoinezanardi/goat-it-api/commit/32b8151b612f44a861cb815b5eac4d15273fef0b))
* **deps:** update dependency fastify to ^5.7.1 ([#368](https://github.com/antoinezanardi/goat-it-api/issues/368)) ([648250a](https://github.com/antoinezanardi/goat-it-api/commit/648250a87653a960a83bd95b9450025a93213039))
* **deps:** update dependency mongoose to ^9.1.0 ([#316](https://github.com/antoinezanardi/goat-it-api/issues/316)) ([5adfd73](https://github.com/antoinezanardi/goat-it-api/commit/5adfd73ed6d0882ba303621fbcfa9d321abca01d))
* **deps:** update dependency mongoose to ^9.1.1 ([#318](https://github.com/antoinezanardi/goat-it-api/issues/318)) ([c237144](https://github.com/antoinezanardi/goat-it-api/commit/c2371447409de162160080b689f558dc2ec2c9b1))
* **deps:** update dependency mongoose to ^9.1.2 ([#329](https://github.com/antoinezanardi/goat-it-api/issues/329)) ([5efa72b](https://github.com/antoinezanardi/goat-it-api/commit/5efa72b88523f3ee1e081110499aa762694f751b))
* **deps:** update dependency mongoose to ^9.1.3 ([#346](https://github.com/antoinezanardi/goat-it-api/issues/346)) ([b5e460e](https://github.com/antoinezanardi/goat-it-api/commit/b5e460ea099e902dedc6bf3952ac1460415495b5))
* **deps:** update dependency mongoose to ^9.1.4 ([#366](https://github.com/antoinezanardi/goat-it-api/issues/366)) ([8e34bc1](https://github.com/antoinezanardi/goat-it-api/commit/8e34bc112c608afd384d5143b2469e090fdd52cf))
* **deps:** update dependency nestjs-zod to ^5.1.0 ([#328](https://github.com/antoinezanardi/goat-it-api/issues/328)) ([5bb532a](https://github.com/antoinezanardi/goat-it-api/commit/5bb532a9ee1df51fd4a33c6fbecb2baa85a25922))
* **deps:** update dependency nestjs-zod to ^5.1.1 ([#338](https://github.com/antoinezanardi/goat-it-api/issues/338)) ([f475a65](https://github.com/antoinezanardi/goat-it-api/commit/f475a65cd43b1a12680fbbb557dab8c8c978bcbe))
* **deps:** update nest monorepo ([#360](https://github.com/antoinezanardi/goat-it-api/issues/360)) ([f44597e](https://github.com/antoinezanardi/goat-it-api/commit/f44597e347de39a981d554aa8e51f5484c0de834))
* **deps:** update nest monorepo to ^11.1.11 ([#313](https://github.com/antoinezanardi/goat-it-api/issues/313)) ([2b3d834](https://github.com/antoinezanardi/goat-it-api/commit/2b3d834d1a2a0e255fd704b813cb356a0b02d4eb))

### 📖 Docs

* document actual codebase patterns and 2024-2025 best practices in AGENTS.md ([#375](https://github.com/antoinezanardi/goat-it-api/issues/375)) ([f53703a](https://github.com/antoinezanardi/goat-it-api/commit/f53703a3b6a1ab392ca87ca1d5eeeb0007c36115))

### 🔩 Refactor

* **admin-question:** rename and update question theme schemas ([#376](https://github.com/antoinezanardi/goat-it-api/issues/376)) ([1c4e4a8](https://github.com/antoinezanardi/goat-it-api/commit/1c4e4a8cb1d688a4e97ba05deb616087791e5f2a))
* **question-theme:** simplify DTO and update import paths ([#335](https://github.com/antoinezanardi/goat-it-api/issues/335)) ([a0922a7](https://github.com/antoinezanardi/goat-it-api/commit/a0922a76421f182c08cf1f2c2e7ca41c2184a5aa))
* **tests:** enhance acceptance test schemas and helpers ([#367](https://github.com/antoinezanardi/goat-it-api/issues/367)) ([4bc3944](https://github.com/antoinezanardi/goat-it-api/commit/4bc39443053f7583758223ca07da17f856d052d6))

### ✅ Tests

* **acceptance:** add public acceptance tests for listing questions ([#358](https://github.com/antoinezanardi/goat-it-api/issues/358)) ([11f229b](https://github.com/antoinezanardi/goat-it-api/commit/11f229b34e2b5fbd6f10825434bcd9f6a392194e)), closes [/#diff-4c7f32a8b03550f0d60d10c0b36e81c9002ac7629cbf31dbedcf987d6b472092R1-R14](https://github.com/antoinezanardi///issues/diff-4c7f32a8b03550f0d60d10c0b36e81c9002ac7629cbf31dbedcf987d6b472092R1-R14) [/#diff-b46969b56ad4195dd63dc536e6940eef3c8fb9cb79ab93d1a25ca75f77d6369cR1-R14](https://github.com/antoinezanardi///issues/diff-b46969b56ad4195dd63dc536e6940eef3c8fb9cb79ab93d1a25ca75f77d6369cR1-R14) [/#diff-b333b3accd061b06cc9e1bcae6ea18dacfa40e85cd2b66e5a57126f122084773R1-R14](https://github.com/antoinezanardi///issues/diff-b333b3accd061b06cc9e1bcae6ea18dacfa40e85cd2b66e5a57126f122084773R1-R14) [/#diff-e08469b2f175c271b232c39cea563aa578be8df0cb9568c8672529d804bdbc87R1-R14](https://github.com/antoinezanardi///issues/diff-e08469b2f175c271b232c39cea563aa578be8df0cb9568c8672529d804bdbc87R1-R14) [/#diff-b7d703c2514f6e9ba5ea4e4272742231f53692a969b4ab8adde036dd6f07df1aR1-R14](https://github.com/antoinezanardi///issues/diff-b7d703c2514f6e9ba5ea4e4272742231f53692a969b4ab8adde036dd6f07df1aR1-R14) [/#diff-154ae356a3de8f1f08d6648134712e4c20cc048925da7dc0b3d996664c84e6e2R1-R14](https://github.com/antoinezanardi///issues/diff-154ae356a3de8f1f08d6648134712e4c20cc048925da7dc0b3d996664c84e6e2R1-R14) [/#diff-a64010abc3d57f11cacc4a29c3ffa3873f41e78b2aff219e56eaae1d9150a5abR1-R14](https://github.com/antoinezanardi///issues/diff-a64010abc3d57f11cacc4a29c3ffa3873f41e78b2aff219e56eaae1d9150a5abR1-R14) [/#diff-c23e25e9afa55e88eae849a938672c1daceceefdae013c5d186d0a10f7b63012R1-R14](https://github.com/antoinezanardi///issues/diff-c23e25e9afa55e88eae849a938672c1daceceefdae013c5d186d0a10f7b63012R1-R14) [/#diff-e7d1ca3260d0b9e7383f990849ea9e5a6200fb406ec740ef73baab1e71f4262bR1-R13](https://github.com/antoinezanardi///issues/diff-e7d1ca3260d0b9e7383f990849ea9e5a6200fb406ec740ef73baab1e71f4262bR1-R13) [/#diff-6bee45e1539476923a6cc5df3d74a1e3900ef99edd7c3bcd1537c226d44cf290L2-R2](https://github.com/antoinezanardi///issues/diff-6bee45e1539476923a6cc5df3d74a1e3900ef99edd7c3bcd1537c226d44cf290L2-R2) [/#diff-6bee45e1539476923a6cc5df3d74a1e3900ef99edd7c3bcd1537c226d44cf290L14-R24](https://github.com/antoinezanardi///issues/diff-6bee45e1539476923a6cc5df3d74a1e3900ef99edd7c3bcd1537c226d44cf290L14-R24)

### 🧹 Chore

* **deps:** update commitlint monorepo to ^20.3.0 ([#322](https://github.com/antoinezanardi/goat-it-api/issues/322)) ([f3e5b25](https://github.com/antoinezanardi/goat-it-api/commit/f3e5b255091b4525dfff5de4120e11363e69eb94))
* **deps:** update commitlint monorepo to ^20.3.1 ([#337](https://github.com/antoinezanardi/goat-it-api/issues/337)) ([7100419](https://github.com/antoinezanardi/goat-it-api/commit/7100419653ba000aac1646d24eb1a3eaff0d09e3))
* **deps:** update dependency @cucumber/cucumber to ^12.5.0 ([#311](https://github.com/antoinezanardi/goat-it-api/issues/311)) ([c4a8ec8](https://github.com/antoinezanardi/goat-it-api/commit/c4a8ec8fbd881c8fb114d5e0014f9fda8c21b7fa))
* **deps:** update dependency @faker-js/faker to ^10.2.0 ([#327](https://github.com/antoinezanardi/goat-it-api/issues/327)) ([e9fa08d](https://github.com/antoinezanardi/goat-it-api/commit/e9fa08d43a2409f77919481850c849cbdb3548eb))
* **deps:** update dependency @nestjs/cli to ^11.0.16 ([#364](https://github.com/antoinezanardi/goat-it-api/issues/364)) ([a96a174](https://github.com/antoinezanardi/goat-it-api/commit/a96a1747517cbdcc94f904f68a64bc1bb36aacf7))
* **deps:** update dependency @stylistic/eslint-plugin to ^5.7.0 ([#339](https://github.com/antoinezanardi/goat-it-api/issues/339)) ([873777b](https://github.com/antoinezanardi/goat-it-api/commit/873777bd1dd8cf1a8ccb0cbb3d49e796870f6103))
* **deps:** update dependency @swc/cli to ^0.7.10 ([#355](https://github.com/antoinezanardi/goat-it-api/issues/355)) ([f6f703a](https://github.com/antoinezanardi/goat-it-api/commit/f6f703aa72aac361b378799c747813b058604e53))
* **deps:** update dependency @swc/core to ^1.15.10 ([#372](https://github.com/antoinezanardi/goat-it-api/issues/372)) ([0e94fef](https://github.com/antoinezanardi/goat-it-api/commit/0e94feff3bd9386cebbbe02f6fa2feacfa2cf2cf))
* **deps:** update dependency @swc/core to ^1.15.8 ([#317](https://github.com/antoinezanardi/goat-it-api/issues/317)) ([0707233](https://github.com/antoinezanardi/goat-it-api/commit/0707233314889308051bd142c86682695da3d90e))
* **deps:** update dependency @types/node to ^24.10.6 ([#341](https://github.com/antoinezanardi/goat-it-api/issues/341)) ([85e2b8f](https://github.com/antoinezanardi/goat-it-api/commit/85e2b8f49eb961ff80003f7f92bd6fd315cfcf41))
* **deps:** update dependency @types/node to ^24.10.7 ([#343](https://github.com/antoinezanardi/goat-it-api/issues/343)) ([bca2b39](https://github.com/antoinezanardi/goat-it-api/commit/bca2b39321bef3987516c40f511a86be2e094e2d))
* **deps:** update dependency @types/node to ^24.10.8 ([#354](https://github.com/antoinezanardi/goat-it-api/issues/354)) ([1c4c1a1](https://github.com/antoinezanardi/goat-it-api/commit/1c4c1a1f94957deccaa7d87496f93c5181e1ab97))
* **deps:** update dependency @types/node to ^24.10.9 ([#362](https://github.com/antoinezanardi/goat-it-api/issues/362)) ([3df05d3](https://github.com/antoinezanardi/goat-it-api/commit/3df05d39574d16e9fa57948c794e2a3fd778e9ab))
* **deps:** update dependency @typescript/native-preview to v7.0.0-dev.20251226.1 ([#308](https://github.com/antoinezanardi/goat-it-api/issues/308)) ([c3b95d8](https://github.com/antoinezanardi/goat-it-api/commit/c3b95d812feae674b7da74b9f86a3b983b0e62a6))
* **deps:** update dependency @typescript/native-preview to v7.0.0-dev.20260111.1 ([#312](https://github.com/antoinezanardi/goat-it-api/issues/312)) ([8a275bd](https://github.com/antoinezanardi/goat-it-api/commit/8a275bd3ec6e65b5ccc3910fa77fe7f75278bd1a))
* **deps:** update dependency @vitest/eslint-plugin to ^1.6.5 ([#324](https://github.com/antoinezanardi/goat-it-api/issues/324)) ([0a33ae1](https://github.com/antoinezanardi/goat-it-api/commit/0a33ae18b20a655125f81387c5ecf3ac652ed025))
* **deps:** update dependency @vitest/eslint-plugin to ^1.6.6 ([#334](https://github.com/antoinezanardi/goat-it-api/issues/334)) ([60603bc](https://github.com/antoinezanardi/goat-it-api/commit/60603bce41bf4ddc832dd1e3e5d5befa2dfdf6a7))
* **deps:** update dependency oxlint-tsgolint to ^0.10.1 ([#323](https://github.com/antoinezanardi/goat-it-api/issues/323)) ([8d585e9](https://github.com/antoinezanardi/goat-it-api/commit/8d585e90b5ec19fa8bc075c922ed18a36f52cbcd))
* **deps:** update dependency oxlint-tsgolint to ^0.11.0 ([#340](https://github.com/antoinezanardi/goat-it-api/issues/340)) ([093f74a](https://github.com/antoinezanardi/goat-it-api/commit/093f74a416d59c6ebd68b7a40cae3768d788ed9e))
* **deps:** update dependency oxlint-tsgolint to ^0.11.1 ([#363](https://github.com/antoinezanardi/goat-it-api/issues/363)) ([0998975](https://github.com/antoinezanardi/goat-it-api/commit/099897511e5d959345462e686e67f5593fe240f7))
* **deps:** update dependency type-fest to ^5.4.0 ([#351](https://github.com/antoinezanardi/goat-it-api/issues/351)) ([736fb24](https://github.com/antoinezanardi/goat-it-api/commit/736fb244a9519c98f322fb8729e66df4d9d5f891))
* **deps:** update dependency type-fest to ^5.4.1 ([#357](https://github.com/antoinezanardi/goat-it-api/issues/357)) ([9d677b1](https://github.com/antoinezanardi/goat-it-api/commit/9d677b1b33ac29314cff7e440c786e8c0748bd15))
* **deps:** update dependency zod to ^4.3.2 ([#320](https://github.com/antoinezanardi/goat-it-api/issues/320)) ([60fea39](https://github.com/antoinezanardi/goat-it-api/commit/60fea3971668b2fae476fad1b05c2935dd1b35ca))
* **deps:** update dependency zod to ^4.3.4 ([#321](https://github.com/antoinezanardi/goat-it-api/issues/321)) ([32420a9](https://github.com/antoinezanardi/goat-it-api/commit/32420a9e8d286a70eaf784eca2321b02ae163221))
* **deps:** update dependency zod to ^4.3.5 ([#325](https://github.com/antoinezanardi/goat-it-api/issues/325)) ([10dd612](https://github.com/antoinezanardi/goat-it-api/commit/10dd61231890f34737bb622c716bb15abfc4007e))
* **deps:** update node.js to v25.3.0 ([#353](https://github.com/antoinezanardi/goat-it-api/issues/353)) ([cc7a1f0](https://github.com/antoinezanardi/goat-it-api/commit/cc7a1f0eaa112feb3db9276d34459d26635e65cc))
* **deps:** update node.js to v25.3.0 ([#359](https://github.com/antoinezanardi/goat-it-api/issues/359)) ([68e9dc2](https://github.com/antoinezanardi/goat-it-api/commit/68e9dc24f191482cb0ebd264db253077038fdfa8))
* **deps:** update node.js to v25.4.0 ([#374](https://github.com/antoinezanardi/goat-it-api/issues/374)) ([32dba2c](https://github.com/antoinezanardi/goat-it-api/commit/32dba2ce26c0bb946773f66b976819a915cfc29f))
* **deps:** update oxlint monorepo to v1.36.0 ([#314](https://github.com/antoinezanardi/goat-it-api/issues/314)) ([417d986](https://github.com/antoinezanardi/goat-it-api/commit/417d986f122c1aa903365d9c7244dad8004ab399))
* **deps:** update oxlint monorepo to v1.37.0 ([#330](https://github.com/antoinezanardi/goat-it-api/issues/330)) ([4f802ce](https://github.com/antoinezanardi/goat-it-api/commit/4f802ce57064f5adaeaeaa0c262a34e0cda2ad88))
* **deps:** update oxlint monorepo to v1.38.0 ([#332](https://github.com/antoinezanardi/goat-it-api/issues/332)) ([080195a](https://github.com/antoinezanardi/goat-it-api/commit/080195a27c134542ce16107a91a1e35e08f691e3))
* **deps:** update pnpm to v10.27.0 ([#319](https://github.com/antoinezanardi/goat-it-api/issues/319)) ([b9f334e](https://github.com/antoinezanardi/goat-it-api/commit/b9f334e990fa1d2f8df70ee7357434db7a7dd27a))
* **deps:** update pnpm to v10.28.0 ([#342](https://github.com/antoinezanardi/goat-it-api/issues/342)) ([cc93cea](https://github.com/antoinezanardi/goat-it-api/commit/cc93cea89c3ee43c4eeaa1afc67e697ea88bedde))
* **deps:** update pnpm to v10.28.1 ([#370](https://github.com/antoinezanardi/goat-it-api/issues/370)) ([2186a78](https://github.com/antoinezanardi/goat-it-api/commit/2186a78cf78d47e3287df715c4461bb814c6ddd2))
* **deps:** update typescript-eslint monorepo to ^8.51.0 ([#315](https://github.com/antoinezanardi/goat-it-api/issues/315)) ([3a9d8b1](https://github.com/antoinezanardi/goat-it-api/commit/3a9d8b150f002c040ca3a2a39f4d9484c04db075))
* **deps:** update typescript-eslint monorepo to ^8.52.0 ([#331](https://github.com/antoinezanardi/goat-it-api/issues/331)) ([96f191a](https://github.com/antoinezanardi/goat-it-api/commit/96f191a31367d7799902745cff373475c03fd26c))
* **deps:** update typescript-eslint monorepo to ^8.53.0 ([#352](https://github.com/antoinezanardi/goat-it-api/issues/352)) ([06e2e9a](https://github.com/antoinezanardi/goat-it-api/commit/06e2e9af41efc1940d6d14f7e21cad354dee67ba))
* **deps:** update typescript-eslint monorepo to ^8.53.1 ([#373](https://github.com/antoinezanardi/goat-it-api/issues/373)) ([2a8a4a2](https://github.com/antoinezanardi/goat-it-api/commit/2a8a4a2badf63c58583e7913bbf82025ac878aa4))
* **deps:** update vitest monorepo to ^4.0.17 ([#348](https://github.com/antoinezanardi/goat-it-api/issues/348)) ([598aa60](https://github.com/antoinezanardi/goat-it-api/commit/598aa6098a2960f18a2177c15c320cb84f4918ba))
* **lint:** update linting rules and disable specific warnings ([#344](https://github.com/antoinezanardi/goat-it-api/issues/344)) ([99420bd](https://github.com/antoinezanardi/goat-it-api/commit/99420bd3819b74fb171b62def85ecdd4b2d099ee))

## [1.10.0](https://github.com/antoinezanardi/goat-it-api/compare/v1.9.0...v1.10.0) (2025-12-25)

### 🚀 Features

* add admin question theme management functionality ([#271](https://github.com/antoinezanardi/goat-it-api/issues/271)) ([b4c45ef](https://github.com/antoinezanardi/goat-it-api/commit/b4c45ef07736a47af73e142df096e4d93c24013f))
* **admin:** implement endpoint to retrieve question theme by ID ([#279](https://github.com/antoinezanardi/goat-it-api/issues/279)) ([cab65cc](https://github.com/antoinezanardi/goat-it-api/commit/cab65ccc32ea5bcdeac2c6df7ca27584fe2d804e))
* **docs:** enhance Swagger documentation with metadata examples and strict validation ([#255](https://github.com/antoinezanardi/goat-it-api/issues/255)) ([b63c49e](https://github.com/antoinezanardi/goat-it-api/commit/b63c49e17a21c1ef29d1aab0e26b2a1bdbb1a5e4))
* **question-theme:** add update functionality for question themes ([#297](https://github.com/antoinezanardi/goat-it-api/issues/297)) ([f3c9cd5](https://github.com/antoinezanardi/goat-it-api/commit/f3c9cd504d82f21129c1057fc21e2eb48d6203f1))
* refactor health endpoint and DTOs for improved structure and clarity ([#258](https://github.com/antoinezanardi/goat-it-api/issues/258)) ([f52f3ba](https://github.com/antoinezanardi/goat-it-api/commit/f52f3bae7812cbd7a67d6633dae7584dca3c84db))

### 🐛 Bug Fixes

* **deps:** update dependency @fastify/static to v9 ([#306](https://github.com/antoinezanardi/goat-it-api/issues/306)) ([f62cc11](https://github.com/antoinezanardi/goat-it-api/commit/f62cc1197e49f26e5a541d148047743ddbdeb7bb))
* **deps:** update dependency mongoose to ^9.0.2 ([#275](https://github.com/antoinezanardi/goat-it-api/issues/275)) ([4d8ad40](https://github.com/antoinezanardi/goat-it-api/commit/4d8ad400f94a9cbe6faebf5ba4d53023228ac13c))
* **deps:** update dependency validator to ^13.15.26 ([#277](https://github.com/antoinezanardi/goat-it-api/issues/277)) ([463c963](https://github.com/antoinezanardi/goat-it-api/commit/463c96367845985e31489aae55b5ec29a435615d))
* **deps:** update nest monorepo to ^11.1.10 ([#295](https://github.com/antoinezanardi/goat-it-api/issues/295)) ([e089df6](https://github.com/antoinezanardi/goat-it-api/commit/e089df606ca871af77db5c87fa6e469060c8a513))

### 📖 Docs

* sync AGENTS.md with actual codebase structure and patterns ([#303](https://github.com/antoinezanardi/goat-it-api/issues/303)) ([b6de9ab](https://github.com/antoinezanardi/goat-it-api/commit/b6de9abd5e92bf662ec89bd82bcd66838eef7e96))

### 🔩 Refactor

* **acceptance:** add validation helpers and schemas for tables ([#278](https://github.com/antoinezanardi/goat-it-api/issues/278)) ([547447a](https://github.com/antoinezanardi/goat-it-api/commit/547447a6f1716538d49142f284696b12413bdd30))
* **admin:** update question theme archiving logic and routes ([#283](https://github.com/antoinezanardi/goat-it-api/issues/283)) ([c627ead](https://github.com/antoinezanardi/goat-it-api/commit/c627ead07dfeb11c5ccdc4981a90d387a9f528f6))
* **question-theme:** rename draft entity to creation command ([#305](https://github.com/antoinezanardi/goat-it-api/issues/305)) ([4dbf7dd](https://github.com/antoinezanardi/goat-it-api/commit/4dbf7dda8d7852a08a003115100f0a5da5ead7c8)), closes [/#diff-29e9149ff1f6693a39d96d5c7c728d5d3e4eb27b3f704c93de049ac83bdcd4b7R3-R26](https://github.com/antoinezanardi///issues/diff-29e9149ff1f6693a39d96d5c7c728d5d3e4eb27b3f704c93de049ac83bdcd4b7R3-R26) [/#diff-4e41abe89a1273f239f6e8b7319d0c40efa6fdd7d1ca5ea1e4089f58e41eb60eL1-R10](https://github.com/antoinezanardi///issues/diff-4e41abe89a1273f239f6e8b7319d0c40efa6fdd7d1ca5ea1e4089f58e41eb60eL1-R10) [/#diff-a1cc5ef884a7e1c624535a56093187940bb669d250a7fb5d3f65e73e5c83fe4cL17-L23](https://github.com/antoinezanardi///issues/diff-a1cc5ef884a7e1c624535a56093187940bb669d250a7fb5d3f65e73e5c83fe4cL17-L23)
* **question-theme:** update import paths for DTOs and entities ([#307](https://github.com/antoinezanardi/goat-it-api/issues/307)) ([c88e3fa](https://github.com/antoinezanardi/goat-it-api/commit/c88e3fa4b6c85e06ee1fb154714d57002d4b49aa))
* streamline question theme controller and enhance admin functionnality ([#288](https://github.com/antoinezanardi/goat-it-api/issues/288)) ([dd2a444](https://github.com/antoinezanardi/goat-it-api/commit/dd2a444c0297b7c600325331a46f9b17ab1dc15d))

### ✅ Tests

* **datatable:** add coercion functions and validation schemas ([#302](https://github.com/antoinezanardi/goat-it-api/issues/302)) ([7c95c25](https://github.com/antoinezanardi/goat-it-api/commit/7c95c250fb548c4ca1d53f4b35ed19d06e432e6e))

### 🔁 CI

* **build:** set build timeout to 5 minutes ([#280](https://github.com/antoinezanardi/goat-it-api/issues/280)) ([554ba17](https://github.com/antoinezanardi/goat-it-api/commit/554ba17981def6f4a493bee2104d78019c9770d5))
* **jobs:** add timeouts to all jobs ([#282](https://github.com/antoinezanardi/goat-it-api/issues/282)) ([ba2477f](https://github.com/antoinezanardi/goat-it-api/commit/ba2477f46ba9eb8c77b95475f32b897d0e88f805))

### 🧹 Chore

* **deps:** update actions/cache action to v5 ([#257](https://github.com/antoinezanardi/goat-it-api/issues/257)) ([54b35cb](https://github.com/antoinezanardi/goat-it-api/commit/54b35cb2466c04f622c1dc1f83ae5b780f298eab))
* **deps:** update dependency @cucumber/cucumber to ^12.4.0 ([#263](https://github.com/antoinezanardi/goat-it-api/issues/263)) ([1476b58](https://github.com/antoinezanardi/goat-it-api/commit/1476b581189b558ea2c30cbeaa4aa2c2ab68ed31))
* **deps:** update dependency @swc/core to ^1.15.4 ([#262](https://github.com/antoinezanardi/goat-it-api/issues/262)) ([f0feb83](https://github.com/antoinezanardi/goat-it-api/commit/f0feb83cbf201b137d59fef924dd08d0c65c2b44))
* **deps:** update dependency @swc/core to ^1.15.5 ([#267](https://github.com/antoinezanardi/goat-it-api/issues/267)) ([82cb3ed](https://github.com/antoinezanardi/goat-it-api/commit/82cb3ed7433e28f295ea735c39eb295b0f9cd928))
* **deps:** update dependency @swc/core to ^1.15.6 ([#276](https://github.com/antoinezanardi/goat-it-api/issues/276)) ([e6de410](https://github.com/antoinezanardi/goat-it-api/commit/e6de410ef8fa68c840a24328481ceb45b48a9acd))
* **deps:** update dependency @swc/core to ^1.15.7 ([#281](https://github.com/antoinezanardi/goat-it-api/issues/281)) ([5be4dfb](https://github.com/antoinezanardi/goat-it-api/commit/5be4dfbe661e417aad8c1e687f1970e1566f39c5))
* **deps:** update dependency @types/node to ^24.10.3 ([#252](https://github.com/antoinezanardi/goat-it-api/issues/252)) ([5020c88](https://github.com/antoinezanardi/goat-it-api/commit/5020c88492ec346297df3c276b80c1ab5ca07914))
* **deps:** update dependency @types/node to ^24.10.4 ([#265](https://github.com/antoinezanardi/goat-it-api/issues/265)) ([18718ed](https://github.com/antoinezanardi/goat-it-api/commit/18718edebbdecd70d13fe9627318a363a4277e8d))
* **deps:** update dependency @typescript/native-preview to v7.0.0-dev.20251212.1 ([#254](https://github.com/antoinezanardi/goat-it-api/issues/254)) ([626d2af](https://github.com/antoinezanardi/goat-it-api/commit/626d2afa825a32b64682c60d2970bcead19b2c9c))
* **deps:** update dependency @typescript/native-preview to v7.0.0-dev.20251219.1 ([#261](https://github.com/antoinezanardi/goat-it-api/issues/261)) ([4968f18](https://github.com/antoinezanardi/goat-it-api/commit/4968f18a7acf95d1f11afc0ded48694f39dd52b4))
* **deps:** update dependency @typescript/native-preview to v7.0.0-dev.20251220.1 ([#292](https://github.com/antoinezanardi/goat-it-api/issues/292)) ([3b3fd75](https://github.com/antoinezanardi/goat-it-api/commit/3b3fd75750231e56d567a322529b8974f1701693))
* **deps:** update dependency @typescript/native-preview to v7.0.0-dev.20251223.1 ([#293](https://github.com/antoinezanardi/goat-it-api/issues/293)) ([0f07b6a](https://github.com/antoinezanardi/goat-it-api/commit/0f07b6af711555e37622505394e36c648b7c9b47))
* **deps:** update dependency @typescript/native-preview to v7.0.0-dev.20251225.1 ([#304](https://github.com/antoinezanardi/goat-it-api/issues/304)) ([372c513](https://github.com/antoinezanardi/goat-it-api/commit/372c513514689927f32b2a8c47efc7c4b9aecb82))
* **deps:** update dependency @vitest/eslint-plugin to ^1.5.4 ([#287](https://github.com/antoinezanardi/goat-it-api/issues/287)) ([97c413a](https://github.com/antoinezanardi/goat-it-api/commit/97c413a82bc19ad9d5de3668db577083fcbd57ce))
* **deps:** update dependency @vitest/eslint-plugin to ^1.6.1 ([#294](https://github.com/antoinezanardi/goat-it-api/issues/294)) ([ae1eb07](https://github.com/antoinezanardi/goat-it-api/commit/ae1eb07fffa10cc796da4fda6d34d679aed0529b))
* **deps:** update dependency @vitest/eslint-plugin to ^1.6.3 ([#299](https://github.com/antoinezanardi/goat-it-api/issues/299)) ([3d7c9ed](https://github.com/antoinezanardi/goat-it-api/commit/3d7c9edd6169a2456e311138c84052b847ca7d3e))
* **deps:** update dependency @vitest/eslint-plugin to ^1.6.4 ([#301](https://github.com/antoinezanardi/goat-it-api/issues/301)) ([6b1a3ab](https://github.com/antoinezanardi/goat-it-api/commit/6b1a3aba93d983688bad242f9e68468a8ad5f5da))
* **deps:** update dependency eslint to ^9.39.2 ([#260](https://github.com/antoinezanardi/goat-it-api/issues/260)) ([84c0299](https://github.com/antoinezanardi/goat-it-api/commit/84c029961206a26e11d4bf289045b1eb67483fae))
* **deps:** update dependency eslint-plugin-oxlint to v1.34.0 ([#289](https://github.com/antoinezanardi/goat-it-api/issues/289)) ([564bd3a](https://github.com/antoinezanardi/goat-it-api/commit/564bd3a65dc1804bee403fdf76aabb2c6b5dbee8))
* **deps:** update dependency oxlint to ^1.34.0 ([#286](https://github.com/antoinezanardi/goat-it-api/issues/286)) ([609d9ec](https://github.com/antoinezanardi/goat-it-api/commit/609d9ec2aea6c99f97b5bd11ae72433e892c30f7))
* **deps:** update dependency oxlint-tsgolint to ^0.10.0 ([#291](https://github.com/antoinezanardi/goat-it-api/issues/291)) ([02d2f23](https://github.com/antoinezanardi/goat-it-api/commit/02d2f23aabd482e0c0de37962d1348a1c35dd920))
* **deps:** update dependency oxlint-tsgolint to ^0.8.6 ([#256](https://github.com/antoinezanardi/goat-it-api/issues/256)) ([d70c2c0](https://github.com/antoinezanardi/goat-it-api/commit/d70c2c03c2a46a46a012fecbd7c722084033af52))
* **deps:** update dependency oxlint-tsgolint to ^0.9.0 ([#264](https://github.com/antoinezanardi/goat-it-api/issues/264)) ([02b7508](https://github.com/antoinezanardi/goat-it-api/commit/02b7508618efee6627b5983238e73ad0b9e43dc3))
* **deps:** update dependency oxlint-tsgolint to ^0.9.1 ([#268](https://github.com/antoinezanardi/goat-it-api/issues/268)) ([4cea406](https://github.com/antoinezanardi/goat-it-api/commit/4cea406c3f2a1293ef59a8c815d2c9f962854ecb))
* **deps:** update dependency oxlint-tsgolint to ^0.9.2 ([#284](https://github.com/antoinezanardi/goat-it-api/issues/284)) ([c5b8e95](https://github.com/antoinezanardi/goat-it-api/commit/c5b8e958168fdf444a496032c4a6dfd76bb0917a))
* **deps:** update dependency zod to ^4.2.0 ([#266](https://github.com/antoinezanardi/goat-it-api/issues/266)) ([07c1f5a](https://github.com/antoinezanardi/goat-it-api/commit/07c1f5ae1052d45301fb9ef66c3c635f0d5d82f3))
* **deps:** update dependency zod to ^4.2.1 ([#273](https://github.com/antoinezanardi/goat-it-api/issues/273)) ([c7794da](https://github.com/antoinezanardi/goat-it-api/commit/c7794da1ba5f9e67fad6b386e0961735a2d8ff01))
* **deps:** update github artifact actions (major) ([#259](https://github.com/antoinezanardi/goat-it-api/issues/259)) ([3dc2de9](https://github.com/antoinezanardi/goat-it-api/commit/3dc2de9efeb91a5e87d375dac2d8e7d366e7e44c))
* **deps:** update mongo docker tag to v8.2.3 ([#290](https://github.com/antoinezanardi/goat-it-api/issues/290)) ([2cf3bf1](https://github.com/antoinezanardi/goat-it-api/commit/2cf3bf1e8ee6691e32ef434bb8bfda59b3eeacdc))
* **deps:** update oxlint monorepo to v1.33.0 ([#269](https://github.com/antoinezanardi/goat-it-api/issues/269)) ([6602798](https://github.com/antoinezanardi/goat-it-api/commit/6602798021db8763d7a4c12da4e28f0991046fd3))
* **deps:** update oxlint monorepo to v1.35.0 ([#296](https://github.com/antoinezanardi/goat-it-api/issues/296)) ([b2f186a](https://github.com/antoinezanardi/goat-it-api/commit/b2f186a47c3e66c4e2eaf0f9d9789584a06ca11b))
* **deps:** update pnpm to v10.26.0 ([#270](https://github.com/antoinezanardi/goat-it-api/issues/270)) ([aff1d9c](https://github.com/antoinezanardi/goat-it-api/commit/aff1d9c0abaf29bb5a8cf179f4ff746b5d2cfc07))
* **deps:** update pnpm to v10.26.1 ([#285](https://github.com/antoinezanardi/goat-it-api/issues/285)) ([56f98d5](https://github.com/antoinezanardi/goat-it-api/commit/56f98d5a44334e79c682bd67cb896fc7288bd996))
* **deps:** update pnpm to v10.26.2 ([#300](https://github.com/antoinezanardi/goat-it-api/issues/300)) ([9317e42](https://github.com/antoinezanardi/goat-it-api/commit/9317e4237e05ed5b4ccc6bcb9158f8b209af17a0))
* **deps:** update typescript-eslint monorepo to ^8.50.0 ([#272](https://github.com/antoinezanardi/goat-it-api/issues/272)) ([e58107e](https://github.com/antoinezanardi/goat-it-api/commit/e58107e06fe8b135dc677da32ee7a4f3e267816b))
* **deps:** update typescript-eslint monorepo to ^8.50.1 ([#298](https://github.com/antoinezanardi/goat-it-api/issues/298)) ([7fd13c6](https://github.com/antoinezanardi/goat-it-api/commit/7fd13c65bf4f5161bacb56898b24a9f6f2230cb9))
* **deps:** update vitest monorepo to ^4.0.16 ([#274](https://github.com/antoinezanardi/goat-it-api/issues/274)) ([1dc1834](https://github.com/antoinezanardi/goat-it-api/commit/1dc18341ace99f8f0eeaf8979e704995c88143c0))

## [1.9.0](https://github.com/antoinezanardi/goat-it-api/compare/v1.8.0...v1.9.0) (2025-12-10)

### 🚀 Features

* **acceptance:** enhance payload override functionality with type pa… ([#246](https://github.com/antoinezanardi/goat-it-api/issues/246)) ([be95ef1](https://github.com/antoinezanardi/goat-it-api/commit/be95ef11a4e6326d8b2a01095f98d1a73f4e86ad))
* **acceptance:** implement acceptance payloads system ([#240](https://github.com/antoinezanardi/goat-it-api/issues/240)) ([845636a](https://github.com/antoinezanardi/goat-it-api/commit/845636afb235320eb48d679a1c5472261b8bc3ea))
* add automated cleanup of numbered diffhunk links from PR descriptions ([#231](https://github.com/antoinezanardi/goat-it-api/issues/231)) ([68e8ad6](https://github.com/antoinezanardi/goat-it-api/commit/68e8ad6ff01a9b550b0fe882ed08a06dd5cdaee6)), closes [#127](https://github.com/antoinezanardi/goat-it-api/issues/127) [antoinezanardi/goat-it-api#127](https://github.com/antoinezanardi/goat-it-api/issues/127)
* **dto:** enforce validation and scenarios ([#248](https://github.com/antoinezanardi/goat-it-api/issues/248)) ([b54f9e6](https://github.com/antoinezanardi/goat-it-api/commit/b54f9e662ce64233e86f5c17600904b2bc8244ee)), closes [/#diff-f6a97b9512a41f320a72d9965f5ea3002d2b0e20829092bb3171fa3a819514bfL62-R65](https://github.com/antoinezanardi///issues/diff-f6a97b9512a41f320a72d9965f5ea3002d2b0e20829092bb3171fa3a819514bfL62-R65) [/#diff-9aa7a4cf4b8f7d150bc9259f2b39afb0fc407894b6319c7c12983acc71b3fdf6L1-L5](https://github.com/antoinezanardi///issues/diff-9aa7a4cf4b8f7d150bc9259f2b39afb0fc407894b6319c7c12983acc71b3fdf6L1-L5)
* **exceptions:** implement global exception filter for handling errors ([#220](https://github.com/antoinezanardi/goat-it-api/issues/220)) ([53d9ce7](https://github.com/antoinezanardi/goat-it-api/commit/53d9ce72ae77522c21a1fd292354db08d557a0b1))
* **question-theme:** add slug property to question theme structure ([#225](https://github.com/antoinezanardi/goat-it-api/issues/225)) ([dd70046](https://github.com/antoinezanardi/goat-it-api/commit/dd700463ce4e9cfcb700c2659ef7085fd2ce9264))
* **question-theme:** implement archive functionality for question themes ([#227](https://github.com/antoinezanardi/goat-it-api/issues/227)) ([ccd404d](https://github.com/antoinezanardi/goat-it-api/commit/ccd404d0b4aca251eeaf2435615924c6e630621b))
* **question-theme:** remove parentId from question theme structure ([#223](https://github.com/antoinezanardi/goat-it-api/issues/223)) ([548a231](https://github.com/antoinezanardi/goat-it-api/commit/548a2315432fe69dc5384f40958a318da5b0d0d4))
* **questions:** create question theme endpoint ([#233](https://github.com/antoinezanardi/goat-it-api/issues/233)) ([dae4ad1](https://github.com/antoinezanardi/goat-it-api/commit/dae4ad1a68551c47da59c8c55277ca9fc88b6dc2))
* **typescript:** use native-preview for typechecking ([#226](https://github.com/antoinezanardi/goat-it-api/issues/226)) ([9d3c77c](https://github.com/antoinezanardi/goat-it-api/commit/9d3c77c0fcd3c9b5c9f76467895a10e3b3af9f6e))
* **validators:** add slug and MongoDB ID validation functions ([#232](https://github.com/antoinezanardi/goat-it-api/issues/232)) ([6908194](https://github.com/antoinezanardi/goat-it-api/commit/690819445eb5c176107acae476e8e899d27d3252))

### 🐛 Bug Fixes

* **deps:** update dependency @nestjs/mongoose to ^11.0.4 ([#251](https://github.com/antoinezanardi/goat-it-api/issues/251)) ([b7577bb](https://github.com/antoinezanardi/goat-it-api/commit/b7577bb4c4a01ffcd6b31c8fcf1477ee64a7a29c))
* **deps:** update dependency mongoose to ^9.0.1 ([#228](https://github.com/antoinezanardi/goat-it-api/issues/228)) ([cb4ab6c](https://github.com/antoinezanardi/goat-it-api/commit/cb4ab6ce6d278874e985457d45cf728e7db48365))

### 📖 Docs

* update AGENTS.md to reflect actual project practices and architecture ([#229](https://github.com/antoinezanardi/goat-it-api/issues/229)) ([2469f88](https://github.com/antoinezanardi/goat-it-api/commit/2469f88eace502cb4d209af36462aa645b06244f))

### ✅ Tests

* include DTO validation tests for API response and question theme ([#247](https://github.com/antoinezanardi/goat-it-api/issues/247)) ([88277ea](https://github.com/antoinezanardi/goat-it-api/commit/88277ea6ad07140e5a37b326c2472a0508655ef0))

### 🧹 Chore

* **deps:** update commitlint monorepo to ^20.2.0 ([#224](https://github.com/antoinezanardi/goat-it-api/issues/224)) ([2509f8a](https://github.com/antoinezanardi/goat-it-api/commit/2509f8a0a1676bc5d042512f0f66de89c5490ea8))
* **deps:** update dependency @types/node to ^24.10.2 ([#243](https://github.com/antoinezanardi/goat-it-api/issues/243)) ([df43ff9](https://github.com/antoinezanardi/goat-it-api/commit/df43ff96617a798a7a2b7d34a9067e1c76968891))
* **deps:** update dependency @typescript/native-preview to v7.0.0-dev.20251206.1 ([#230](https://github.com/antoinezanardi/goat-it-api/issues/230)) ([f405112](https://github.com/antoinezanardi/goat-it-api/commit/f405112dad470a7fe8265093f5f1d1a70a975948))
* **deps:** update dependency @typescript/native-preview to v7.0.0-dev.20251209.1 ([#234](https://github.com/antoinezanardi/goat-it-api/issues/234)) ([ef1e0e1](https://github.com/antoinezanardi/goat-it-api/commit/ef1e0e1b53fe10c57e63abb432b9b88930f663a1))
* **deps:** update dependency @typescript/native-preview to v7.0.0-dev.20251210.1 ([#249](https://github.com/antoinezanardi/goat-it-api/issues/249)) ([4d7bea3](https://github.com/antoinezanardi/goat-it-api/commit/4d7bea3ef2de251534877a810d967241b2bd68fc))
* **deps:** update dependency @vitest/eslint-plugin to ^1.5.2 ([#236](https://github.com/antoinezanardi/goat-it-api/issues/236)) ([117e2b9](https://github.com/antoinezanardi/goat-it-api/commit/117e2b93bdf4f46dc4bc199a529566e2f735c484))
* **deps:** update dependency eslint-plugin-oxlint to v1.32.0 ([#239](https://github.com/antoinezanardi/goat-it-api/issues/239)) ([48a57f8](https://github.com/antoinezanardi/goat-it-api/commit/48a57f8c42d8d287f090effe471c37cc2d395133))
* **deps:** update dependency oxlint to ^1.32.0 ([#238](https://github.com/antoinezanardi/goat-it-api/issues/238)) ([f1cc000](https://github.com/antoinezanardi/goat-it-api/commit/f1cc0009905a3764b3e6bd8dbb300d6702289a44))
* **deps:** update dependency oxlint-tsgolint to ^0.8.4 ([#237](https://github.com/antoinezanardi/goat-it-api/issues/237)) ([f7f02e8](https://github.com/antoinezanardi/goat-it-api/commit/f7f02e8e3716630f4a1aaf12aa124224970d6210))
* **deps:** update dependency oxlint-tsgolint to ^0.8.5 ([#250](https://github.com/antoinezanardi/goat-it-api/issues/250)) ([0210e8e](https://github.com/antoinezanardi/goat-it-api/commit/0210e8e47de0b3c8f3a3a41f21c12efa6802a670))
* **deps:** update dependency type-fest to ^5.3.1 ([#235](https://github.com/antoinezanardi/goat-it-api/issues/235)) ([963720a](https://github.com/antoinezanardi/goat-it-api/commit/963720a2cf2261eb0269fe020e46b134dd5e4721))
* **deps:** update pnpm to v10.25.0 ([#241](https://github.com/antoinezanardi/goat-it-api/issues/241)) ([67be706](https://github.com/antoinezanardi/goat-it-api/commit/67be706c5de19de6c1a5d7b11f460f98da1a2d65))
* **deps:** update raven-actions/actionlint action to v2.1.0 ([#244](https://github.com/antoinezanardi/goat-it-api/issues/244)) ([f85e896](https://github.com/antoinezanardi/goat-it-api/commit/f85e8965677e45bc42304e64daa0311c6e730012))
* **deps:** update sonarsource/sonarqube-scan-action action to v7 ([#245](https://github.com/antoinezanardi/goat-it-api/issues/245)) ([197f3ce](https://github.com/antoinezanardi/goat-it-api/commit/197f3ce3d15f5c4e8e2bd351acb28e3fd400b3b1))
* **deps:** update typescript-eslint monorepo to ^8.49.0 ([#242](https://github.com/antoinezanardi/goat-it-api/issues/242)) ([8f48c4c](https://github.com/antoinezanardi/goat-it-api/commit/8f48c4c55ce355ed6eb7f3c052df7f13bef1e8db))
* **deps:** update vitest monorepo to ^4.0.15 ([#221](https://github.com/antoinezanardi/goat-it-api/issues/221)) ([887075e](https://github.com/antoinezanardi/goat-it-api/commit/887075e61d44a0b8c23afc57b1329132a04e2eb6))

## [1.8.0](https://github.com/antoinezanardi/goat-it-api/compare/v1.7.0...v1.8.0) (2025-12-02)

### 🚀 Features

* **config:** update environment configuration and add AppConfigService ([#202](https://github.com/antoinezanardi/goat-it-api/issues/202)) ([4120953](https://github.com/antoinezanardi/goat-it-api/commit/4120953dbaa21fa8c1a414ab6dfee0d83ab05977)), closes [/#diff-aa37716a64eb9de4bc63e493a7cf3f8a3677702e09999a21020625df47058447L2-R11](https://github.com/antoinezanardi///issues/diff-aa37716a64eb9de4bc63e493a7cf3f8a3677702e09999a21020625df47058447L2-R11) [/#diff-cdadf8f5b870cf239c60cdc5eeec3e534dc8432ea34102039887bead9d7ab97dL2-R11](https://github.com/antoinezanardi///issues/diff-cdadf8f5b870cf239c60cdc5eeec3e534dc8432ea34102039887bead9d7ab97dL2-R11)
* **cors:** configure CORS settings using environment variables ([#207](https://github.com/antoinezanardi/goat-it-api/issues/207)) ([5891682](https://github.com/antoinezanardi/goat-it-api/commit/5891682dafde9785dc0f01e5c4d9c27ff2457a83)), closes [/#diff-dcf10b4c408136896691d6abf22391574227d491bb5315ca73548278551b9784R3](https://github.com/antoinezanardi///issues/diff-dcf10b4c408136896691d6abf22391574227d491bb5315ca73548278551b9784R3) [/#diff-dcf10b4c408136896691d6abf22391574227d491bb5315ca73548278551b9784R3](https://github.com/antoinezanardi///issues/diff-dcf10b4c408136896691d6abf22391574227d491bb5315ca73548278551b9784R3) [/#diff-dcf10b4c408136896691d6abf22391574227d491bb5315ca73548278551b9784L13-R18](https://github.com/antoinezanardi///issues/diff-dcf10b4c408136896691d6abf22391574227d491bb5315ca73548278551b9784L13-R18) [/#diff-dcf10b4c408136896691d6abf22391574227d491bb5315ca73548278551b9784L26-R49](https://github.com/antoinezanardi///issues/diff-dcf10b4c408136896691d6abf22391574227d491bb5315ca73548278551b9784L26-R49) [/#diff-261dd97ce126725b6437e942f0e0ce056477a7673d2bdd92fdb34bd8de6718bbL16-R16](https://github.com/antoinezanardi///issues/diff-261dd97ce126725b6437e942f0e0ce056477a7673d2bdd92fdb34bd8de6718bbL16-R16) [/#diff-49763da27a0bc6dc0ba0b7c6b199a92febbe98fe6f9ca824b4d34e16cf210b8bR18-L19](https://github.com/antoinezanardi///issues/diff-49763da27a0bc6dc0ba0b7c6b199a92febbe98fe6f9ca824b4d34e16cf210b8bR18-L19)
* **database:** use environment variables for database configuration ([#206](https://github.com/antoinezanardi/goat-it-api/issues/206)) ([2b7f932](https://github.com/antoinezanardi/goat-it-api/commit/2b7f932adb5ecb8fd47fb136b3515b00c74f5a6b))
* **env:** enhance environment validation ([#205](https://github.com/antoinezanardi/goat-it-api/issues/205)) ([a40b4d5](https://github.com/antoinezanardi/goat-it-api/commit/a40b4d5f8f3b9fcb32c040ef5db2545f53b602e2)), closes [#186](https://github.com/antoinezanardi/goat-it-api/issues/186)
* **fixtures:** implement fixtures system for acceptance tests ([#195](https://github.com/antoinezanardi/goat-it-api/issues/195)) ([592a2b1](https://github.com/antoinezanardi/goat-it-api/commit/592a2b17d720c448c4bde8f43ccc00564661b262))
* **hooks:** enhance acceptance test hooks with process management ([#200](https://github.com/antoinezanardi/goat-it-api/issues/200)) ([432ae36](https://github.com/antoinezanardi/goat-it-api/commit/432ae364a44e26a3e0c46e9ec672d3a6cb87574a)), closes [/#diff-2b5f552a12f56af6f5fc27cd6ce2d0b28d40ae3a03b3dcd110090135544b9367L1-R32](https://github.com/antoinezanardi///issues/diff-2b5f552a12f56af6f5fc27cd6ce2d0b28d40ae3a03b3dcd110090135544b9367L1-R32) [/#diff-2b5f552a12f56af6f5fc27cd6ce2d0b28d40ae3a03b3dcd110090135544b9367L1-R32](https://github.com/antoinezanardi///issues/diff-2b5f552a12f56af6f5fc27cd6ce2d0b28d40ae3a03b3dcd110090135544b9367L1-R32) [/#diff-2b5f552a12f56af6f5fc27cd6ce2d0b28d40ae3a03b3dcd110090135544b9367L1-R32](https://github.com/antoinezanardi///issues/diff-2b5f552a12f56af6f5fc27cd6ce2d0b28d40ae3a03b3dcd110090135544b9367L1-R32) [/#diff-262e14f4c39684bc2c20527dc256b938d16977b4f1cb1e4bd0d0b9795c8c48b0R1-R7](https://github.com/antoinezanardi///issues/diff-262e14f4c39684bc2c20527dc256b938d16977b4f1cb1e4bd0d0b9795c8c48b0R1-R7)
* **localization:** add fallback locale configuration and middleware ([#210](https://github.com/antoinezanardi/goat-it-api/issues/210)) ([b82900f](https://github.com/antoinezanardi/goat-it-api/commit/b82900f4cd4cebe3e4f6b7261d3267ab2fe5af1e))
* **pipes:** implement MongoIdPipe for validating MongoDB ObjectIds ([#212](https://github.com/antoinezanardi/goat-it-api/issues/212)) ([2a45afa](https://github.com/antoinezanardi/goat-it-api/commit/2a45afad63d61dc9f9afba7ca3962a93e91b9eab))
* **question-theme:** implement find question theme by ID ([#215](https://github.com/antoinezanardi/goat-it-api/issues/215)) ([ce3c4f5](https://github.com/antoinezanardi/goat-it-api/commit/ce3c4f56b2f849a20fecfc9c53b733fc01ad554a))
* **tests:** add option to skip application build for acceptance tests ([#213](https://github.com/antoinezanardi/goat-it-api/issues/213)) ([5ed36d4](https://github.com/antoinezanardi/goat-it-api/commit/5ed36d4fdf7fbfbc39f72a953b19819f2e9409f7))

### 🔩 Refactor

* **faketories:** rename factory files to faketory ([#198](https://github.com/antoinezanardi/goat-it-api/issues/198)) ([e87df7d](https://github.com/antoinezanardi/goat-it-api/commit/e87df7d25e0776f9e7424aece686b3804da22df8))

### ✅ Tests

* **question-theme:** add question theme retrieval feature tests ([#208](https://github.com/antoinezanardi/goat-it-api/issues/208)) ([5336b58](https://github.com/antoinezanardi/goat-it-api/commit/5336b58a02b1ec77753eef99a16b818de9638751))

### 🧹 Chore

* **deps:** update dependency @cucumber/cucumber to ^12.3.0 ([#216](https://github.com/antoinezanardi/goat-it-api/issues/216)) ([f6dc427](https://github.com/antoinezanardi/goat-it-api/commit/f6dc42752b63add81999004c4f10ff9bd48c77e3))
* **deps:** update dependency @nestjs/cli to ^11.0.13 ([#201](https://github.com/antoinezanardi/goat-it-api/issues/201)) ([074180a](https://github.com/antoinezanardi/goat-it-api/commit/074180a0ed72351fabd03db09061c7a833a0a94f))
* **deps:** update dependency @nestjs/cli to ^11.0.14 ([#204](https://github.com/antoinezanardi/goat-it-api/issues/204)) ([48e5b05](https://github.com/antoinezanardi/goat-it-api/commit/48e5b05074a3044ff5d66ee118f70053f86a37c1))
* **deps:** update dependency @vitest/eslint-plugin to ^1.5.1 ([#209](https://github.com/antoinezanardi/goat-it-api/issues/209)) ([6e29a2e](https://github.com/antoinezanardi/goat-it-api/commit/6e29a2e7345cc97bd1b911249abc5142c5029875))
* **deps:** update dependency oxlint-tsgolint to ^0.8.3 ([#199](https://github.com/antoinezanardi/goat-it-api/issues/199)) ([961a1e1](https://github.com/antoinezanardi/goat-it-api/commit/961a1e17c23590f318cd7f614a935b2d2f24e477))
* **deps:** update dependency pino-pretty to ^13.1.3 ([#214](https://github.com/antoinezanardi/goat-it-api/issues/214)) ([8d6709b](https://github.com/antoinezanardi/goat-it-api/commit/8d6709b76122090d240cb164b46e8457af65fc75))
* **deps:** update dependency tsx to ^4.21.0 ([#211](https://github.com/antoinezanardi/goat-it-api/issues/211)) ([83c3367](https://github.com/antoinezanardi/goat-it-api/commit/83c33679688ec796c741e1479d3209190b23b2df))
* **deps:** update dependency type-fest to ^5.3.0 ([#219](https://github.com/antoinezanardi/goat-it-api/issues/219)) ([e9cbbc5](https://github.com/antoinezanardi/goat-it-api/commit/e9cbbc5d5e6fc7af01cd17718565fa515ba183b7))
* **deps:** update oxlint monorepo to v1.31.0 ([#217](https://github.com/antoinezanardi/goat-it-api/issues/217)) ([223bcf0](https://github.com/antoinezanardi/goat-it-api/commit/223bcf090dbea077a3d55021af341dc61b4fc822))
* **deps:** update pnpm to v10.24.0 ([#203](https://github.com/antoinezanardi/goat-it-api/issues/203)) ([ee9464a](https://github.com/antoinezanardi/goat-it-api/commit/ee9464ae03c3ec719e5e5ea3cb5da7344abc04fd))
* **deps:** update typescript-eslint monorepo to ^8.48.1 ([#218](https://github.com/antoinezanardi/goat-it-api/issues/218)) ([9b4a35b](https://github.com/antoinezanardi/goat-it-api/commit/9b4a35b03f9066d4e842e855d4ebd2783450b74e))
* **deps:** update vitest monorepo to ^4.0.14 ([#196](https://github.com/antoinezanardi/goat-it-api/issues/196)) ([cbab345](https://github.com/antoinezanardi/goat-it-api/commit/cbab34539f435410fb5e3e7fde6f879fa1d94784))

## [1.7.0](https://github.com/antoinezanardi/goat-it-api/compare/v1.6.0...v1.7.0) (2025-11-25)

### 🚀 Features

* **Config:** create config module to handle env variables ([#74](https://github.com/antoinezanardi/goat-it-api/issues/74)) ([f0b33c2](https://github.com/antoinezanardi/goat-it-api/commit/f0b33c2c275ccc9696faff66d1f505db634b8a98)), closes [#22](https://github.com/antoinezanardi/goat-it-api/issues/22)
* **question-theme:** implement FindAllQuestionThemes use case and controller ([#177](https://github.com/antoinezanardi/goat-it-api/issues/177)) ([d2db73c](https://github.com/antoinezanardi/goat-it-api/commit/d2db73c144b736f7530aa1dbe2da703aece889bf))
* **question-theme:** implement mongoose schema and types for question themes ([#165](https://github.com/antoinezanardi/goat-it-api/issues/165)) ([fe75997](https://github.com/antoinezanardi/goat-it-api/commit/fe75997685b63fc33733fef9a971dcd1e94a0de5)), closes [#113](https://github.com/antoinezanardi/goat-it-api/issues/113)

### 🐛 Bug Fixes

* **deps:** update dependency @nestjs/swagger to ^11.2.3 ([#154](https://github.com/antoinezanardi/goat-it-api/issues/154)) ([fc7c19d](https://github.com/antoinezanardi/goat-it-api/commit/fc7c19d571f529085b3212227930cce0571257f8))
* **deps:** update dependency mongoose to ^8.20.1 ([#170](https://github.com/antoinezanardi/goat-it-api/issues/170)) ([78898e2](https://github.com/antoinezanardi/goat-it-api/commit/78898e24ab237cc2a693d704857b49811d434c9a))
* **deps:** update dependency mongoose to v9 ([#173](https://github.com/antoinezanardi/goat-it-api/issues/173)) ([2f8ea8d](https://github.com/antoinezanardi/goat-it-api/commit/2f8ea8da8be6ca1124043a2b973836912b51a756))
* **deps:** update dependency nestjs-pino to ^4.5.0 ([#194](https://github.com/antoinezanardi/goat-it-api/issues/194)) ([90fe63b](https://github.com/antoinezanardi/goat-it-api/commit/90fe63ba892332a17623c731a000e81590288bf3))
* **deps:** update dependency zod to ^4.1.13 ([#187](https://github.com/antoinezanardi/goat-it-api/issues/187)) ([3354c2e](https://github.com/antoinezanardi/goat-it-api/commit/3354c2e3f437758eac9218c78d542423e059294e))

### 🔩 Refactor

* **controllers:** add ControllerPrefixes enum for route management ([#188](https://github.com/antoinezanardi/goat-it-api/issues/188)) ([387fa2c](https://github.com/antoinezanardi/goat-it-api/commit/387fa2c90aa45254cd4e657fd00be5672da28ade))
* **env:** rename Env type to AppEnv and update related files ([#192](https://github.com/antoinezanardi/goat-it-api/issues/192)) ([dfb43e7](https://github.com/antoinezanardi/goat-it-api/commit/dfb43e71e2882ac8f5f9228158f4b6b4bd2cf251))
* **mongoose:** introduce MongooseDocumentStub for type safety ([#191](https://github.com/antoinezanardi/goat-it-api/issues/191)) ([93eeb3d](https://github.com/antoinezanardi/goat-it-api/commit/93eeb3d45895d701ab3927cfa571e75d3f918030))

### 🧹 Chore

* **cors:** configure CORS policy ([#76](https://github.com/antoinezanardi/goat-it-api/issues/76)) ([646abc6](https://github.com/antoinezanardi/goat-it-api/commit/646abc6936da2ae1af83f6e3843533f897b1da94)), closes [#20](https://github.com/antoinezanardi/goat-it-api/issues/20)
* **ddd:** reorganize directory structure for better clarity ([#160](https://github.com/antoinezanardi/goat-it-api/issues/160)) ([6e58b43](https://github.com/antoinezanardi/goat-it-api/commit/6e58b4374c9ec8b2b70ef83a36cc6f8b51841874))
* **deps:** update actions/checkout action to v6 ([#171](https://github.com/antoinezanardi/goat-it-api/issues/171)) ([7d53d06](https://github.com/antoinezanardi/goat-it-api/commit/7d53d0614ee853483ecb359bb77506e315bfa01b))
* **deps:** update dependency @eslint/config-inspector to ^1.4.1 ([#158](https://github.com/antoinezanardi/goat-it-api/issues/158)) ([a25e726](https://github.com/antoinezanardi/goat-it-api/commit/a25e726841c06731106c500b9e048f3424290a96))
* **deps:** update dependency @eslint/config-inspector to ^1.4.2 ([#178](https://github.com/antoinezanardi/goat-it-api/issues/178)) ([3725e2f](https://github.com/antoinezanardi/goat-it-api/commit/3725e2f3d00f441cf2c5a768989f733011a000ea))
* **deps:** update dependency @nestjs/cli to ^11.0.11 ([#157](https://github.com/antoinezanardi/goat-it-api/issues/157)) ([2c6404d](https://github.com/antoinezanardi/goat-it-api/commit/2c6404d5ae8c4ff0356e9e95ec811c55d8c3fbe8))
* **deps:** update dependency @nestjs/cli to ^11.0.12 ([#161](https://github.com/antoinezanardi/goat-it-api/issues/161)) ([9c2934f](https://github.com/antoinezanardi/goat-it-api/commit/9c2934f206287827b137899d99f3e2497b646c87))
* **deps:** update dependency @stylistic/eslint-plugin to ^5.6.0 ([#155](https://github.com/antoinezanardi/goat-it-api/issues/155)) ([d530ab8](https://github.com/antoinezanardi/goat-it-api/commit/d530ab8437ded566d0a3fed16cdcc0708cdef764))
* **deps:** update dependency @stylistic/eslint-plugin to ^5.6.1 ([#159](https://github.com/antoinezanardi/goat-it-api/issues/159)) ([9be633a](https://github.com/antoinezanardi/goat-it-api/commit/9be633a2dae3890cb5c33fcc3f373f2e8ced65ce))
* **deps:** update dependency @swc/core to ^1.15.3 ([#172](https://github.com/antoinezanardi/goat-it-api/issues/172)) ([95f59be](https://github.com/antoinezanardi/goat-it-api/commit/95f59beb460d89d03265b95d6094f0959d1af98c))
* **deps:** update dependency @vitest/eslint-plugin to ^1.4.4 ([#182](https://github.com/antoinezanardi/goat-it-api/issues/182)) ([e415bac](https://github.com/antoinezanardi/goat-it-api/commit/e415bac7ca28ede7c8f6ca887891c673447bc81a))
* **deps:** update dependency @vitest/eslint-plugin to ^1.5.0 ([#193](https://github.com/antoinezanardi/goat-it-api/issues/193)) ([e986d40](https://github.com/antoinezanardi/goat-it-api/commit/e986d40fcec339cc31de0df7439465046330e42a))
* **deps:** update dependency lint-staged to ^16.2.7 ([#164](https://github.com/antoinezanardi/goat-it-api/issues/164)) ([da05b6f](https://github.com/antoinezanardi/goat-it-api/commit/da05b6fd7d29c8c44be31e43c2994dccfc4ebcf9))
* **deps:** update dependency oxlint-tsgolint to ^0.7.3 ([#162](https://github.com/antoinezanardi/goat-it-api/issues/162)) ([fdc0520](https://github.com/antoinezanardi/goat-it-api/commit/fdc05207b908184c3a080395e4214e0b05e57c71))
* **deps:** update dependency oxlint-tsgolint to ^0.8.0 ([#168](https://github.com/antoinezanardi/goat-it-api/issues/168)) ([98d1b46](https://github.com/antoinezanardi/goat-it-api/commit/98d1b464fef2eb297d0a07fa79abf19f641f8f91))
* **deps:** update dependency oxlint-tsgolint to ^0.8.1 ([#176](https://github.com/antoinezanardi/goat-it-api/issues/176)) ([f18abd1](https://github.com/antoinezanardi/goat-it-api/commit/f18abd1f6c130e5304e2b2f7fd5f3aac15f74cc1))
* **deps:** update dependency oxlint-tsgolint to ^0.8.2 ([#183](https://github.com/antoinezanardi/goat-it-api/issues/183)) ([9fee8d2](https://github.com/antoinezanardi/goat-it-api/commit/9fee8d23b384809677eec360d5f394f1a3eea7c0))
* **deps:** update dependency rimraf to ^6.1.2 ([#163](https://github.com/antoinezanardi/goat-it-api/issues/163)) ([3ddf7f2](https://github.com/antoinezanardi/goat-it-api/commit/3ddf7f233cf901570438fd817301e8b59d9f333a))
* **deps:** update dependency unplugin-swc to ^1.5.9 ([#189](https://github.com/antoinezanardi/goat-it-api/issues/189)) ([04428e7](https://github.com/antoinezanardi/goat-it-api/commit/04428e726240dd59e6109e1847238bf6c983ff93))
* **deps:** update dependency zod to ^4.1.13 ([#181](https://github.com/antoinezanardi/goat-it-api/issues/181)) ([ca20bf4](https://github.com/antoinezanardi/goat-it-api/commit/ca20bf49622e7d7319da5953b3ba30e8e25b24c7))
* **deps:** update mongo docker tag to v8.2.2 ([#166](https://github.com/antoinezanardi/goat-it-api/issues/166)) ([687da30](https://github.com/antoinezanardi/goat-it-api/commit/687da306ebbe3e1b9c14cf4c521a7439fda32221))
* **deps:** update oxlint monorepo to v1.30.0 ([#184](https://github.com/antoinezanardi/goat-it-api/issues/184)) ([be8a905](https://github.com/antoinezanardi/goat-it-api/commit/be8a905408b9a472fbf62af74bc84c287b720612))
* **deps:** update pnpm to v10.23.0 ([#169](https://github.com/antoinezanardi/goat-it-api/issues/169)) ([a78f1a2](https://github.com/antoinezanardi/goat-it-api/commit/a78f1a2a040d68320f8fb0df865873cb406dc689))
* **deps:** update stryker-js monorepo to ^9.4.0 ([#180](https://github.com/antoinezanardi/goat-it-api/issues/180)) ([be1d1c7](https://github.com/antoinezanardi/goat-it-api/commit/be1d1c7a5bf49d6966d4275d6d6a2e326e86b0ba))
* **deps:** update typescript-eslint monorepo to ^8.48.0 ([#190](https://github.com/antoinezanardi/goat-it-api/issues/190)) ([34ad119](https://github.com/antoinezanardi/goat-it-api/commit/34ad119d11699067c221a45726164737c8dfdf90))
* **deps:** update vitest monorepo to ^4.0.12 ([#167](https://github.com/antoinezanardi/goat-it-api/issues/167)) ([63da64e](https://github.com/antoinezanardi/goat-it-api/commit/63da64e24e9c92eddaf1c5964be58eabb8857ecd))
* **deps:** update vitest monorepo to ^4.0.13 ([#174](https://github.com/antoinezanardi/goat-it-api/issues/174)) ([6a7f3c8](https://github.com/antoinezanardi/goat-it-api/commit/6a7f3c86b845eda3422834620ff563360ee11045))
* **mock:** improve type definitions for mocked services ([#175](https://github.com/antoinezanardi/goat-it-api/issues/175)) ([804378d](https://github.com/antoinezanardi/goat-it-api/commit/804378dcecbc2ad80713a63584a2f65015d05e29))
* **node:** upgrade Node.js version to 25 ([#179](https://github.com/antoinezanardi/goat-it-api/issues/179)) ([cdf946e](https://github.com/antoinezanardi/goat-it-api/commit/cdf946ecd181578968a31bbf414cd7fada4b15a9))

## [1.6.0](https://github.com/antoinezanardi/goat-it-api/compare/v1.5.0...v1.6.0) (2025-11-17)

### 🚀 Features

* add Swagger tags and refactor response DTOs in app and health controllers ([#141](https://github.com/antoinezanardi/goat-it-api/issues/141)) ([8653280](https://github.com/antoinezanardi/goat-it-api/commit/8653280205bdb89792017149caee805021a30ac8))
* **health:** implement health check module with service and controller ([#140](https://github.com/antoinezanardi/goat-it-api/issues/140)) ([4583465](https://github.com/antoinezanardi/goat-it-api/commit/458346501ab8d8ab6863add22d60c0714158ab85)), closes [#28](https://github.com/antoinezanardi/goat-it-api/issues/28)

### 🐛 Bug Fixes

* **deps:** update dependency @nestjs/swagger to ^11.2.2 ([#147](https://github.com/antoinezanardi/goat-it-api/issues/147)) ([7649c6a](https://github.com/antoinezanardi/goat-it-api/commit/7649c6aac78fb9c3e4156f9d340e6a578a254d2c))
* **deps:** update dependency mongoose to ^8.20.0 ([#146](https://github.com/antoinezanardi/goat-it-api/issues/146)) ([a604a8b](https://github.com/antoinezanardi/goat-it-api/commit/a604a8b564eb7e333e614ea1260d37bd211ce28b))
* **deps:** update nest monorepo to ^11.1.9 ([#144](https://github.com/antoinezanardi/goat-it-api/issues/144)) ([8c3d33c](https://github.com/antoinezanardi/goat-it-api/commit/8c3d33c1009b3fad8637303188ef544f17377d20))

### 🧹 Chore

* **deps:** update dependency @swc/core to ^1.15.1 ([#130](https://github.com/antoinezanardi/goat-it-api/issues/130)) ([9d32d36](https://github.com/antoinezanardi/goat-it-api/commit/9d32d368bdc9406afd4bc292f62d0b9f99401a6c))
* **deps:** update dependency @swc/core to ^1.15.2 ([#145](https://github.com/antoinezanardi/goat-it-api/issues/145)) ([2f35c64](https://github.com/antoinezanardi/goat-it-api/commit/2f35c648f926a649cb7c5dff760864f5911cec53))
* **deps:** update dependency @vitest/eslint-plugin to ^1.4.2 ([#131](https://github.com/antoinezanardi/goat-it-api/issues/131)) ([bf51aee](https://github.com/antoinezanardi/goat-it-api/commit/bf51aee279c3b77c484dce9efdd7703a04572526))
* **deps:** update dependency @vitest/eslint-plugin to ^1.4.3 ([#148](https://github.com/antoinezanardi/goat-it-api/issues/148)) ([5ba93b1](https://github.com/antoinezanardi/goat-it-api/commit/5ba93b10f2dd3b00c98186ab563e5dc057682bae))
* **deps:** update dependency oxlint-tsgolint to ^0.6.0 ([#137](https://github.com/antoinezanardi/goat-it-api/issues/137)) ([97a5202](https://github.com/antoinezanardi/goat-it-api/commit/97a52021195f176b1bacfc6bc195555d2966c437))
* **deps:** update dependency oxlint-tsgolint to ^0.7.0 ([#149](https://github.com/antoinezanardi/goat-it-api/issues/149)) ([4fba81e](https://github.com/antoinezanardi/goat-it-api/commit/4fba81ebfd95ef5570b6b0b59e1cbcb0780b3de1))
* **deps:** update dependency oxlint-tsgolint to ^0.7.1 ([#150](https://github.com/antoinezanardi/goat-it-api/issues/150)) ([d8ea4e3](https://github.com/antoinezanardi/goat-it-api/commit/d8ea4e3445f67ff4b44af6bc9ca0bea13993ac39))
* **deps:** update dependency semantic-release to ^25.0.2 ([#128](https://github.com/antoinezanardi/goat-it-api/issues/128)) ([c450293](https://github.com/antoinezanardi/goat-it-api/commit/c4502933d9b89d32a1eda7e021b3edb1f93e1abf))
* **deps:** update node.js to >=24.11.1 ([#135](https://github.com/antoinezanardi/goat-it-api/issues/135)) ([8f42e5f](https://github.com/antoinezanardi/goat-it-api/commit/8f42e5fb55d89d5a74b95e0915e97b63c4b75b15))
* **deps:** update node.js to v24.11.1 ([#139](https://github.com/antoinezanardi/goat-it-api/issues/139)) ([092becd](https://github.com/antoinezanardi/goat-it-api/commit/092becd717d09a36189743ad7c681b3367741fce))
* **deps:** update oxlint monorepo to v1.28.0 ([#134](https://github.com/antoinezanardi/goat-it-api/issues/134)) ([e1cfd7a](https://github.com/antoinezanardi/goat-it-api/commit/e1cfd7a2820edb2c13a32e56bb3a8dde19a54078))
* **deps:** update oxlint monorepo to v1.29.0 ([#152](https://github.com/antoinezanardi/goat-it-api/issues/152)) ([79d2b90](https://github.com/antoinezanardi/goat-it-api/commit/79d2b90a3603d42757060fba26caf323c756d405))
* **deps:** update pnpm to v10.21.0 ([#132](https://github.com/antoinezanardi/goat-it-api/issues/132)) ([2801e74](https://github.com/antoinezanardi/goat-it-api/commit/2801e749644d7e85f6c5913f26a65cda0ed1f491))
* **deps:** update pnpm to v10.22.0 ([#138](https://github.com/antoinezanardi/goat-it-api/issues/138)) ([ddbcce0](https://github.com/antoinezanardi/goat-it-api/commit/ddbcce05536f38ea9ada7d2356de777e89edb4f5))
* **deps:** update typescript-eslint monorepo to ^8.46.4 ([#133](https://github.com/antoinezanardi/goat-it-api/issues/133)) ([8e9eaf1](https://github.com/antoinezanardi/goat-it-api/commit/8e9eaf1f8631b709d051d57ecf6a2bfee68f3fa2))
* **deps:** update typescript-eslint monorepo to ^8.47.0 ([#153](https://github.com/antoinezanardi/goat-it-api/issues/153)) ([878baba](https://github.com/antoinezanardi/goat-it-api/commit/878baba0014822778d2a507f6143ec0c4a1034e4))
* **deps:** update vitest monorepo to ^4.0.10 ([#151](https://github.com/antoinezanardi/goat-it-api/issues/151)) ([69d23cf](https://github.com/antoinezanardi/goat-it-api/commit/69d23cf4387a9e5ae2323f44a97ff1326de5d447))
* **deps:** update vitest monorepo to ^4.0.9 ([#143](https://github.com/antoinezanardi/goat-it-api/issues/143)) ([62990ab](https://github.com/antoinezanardi/goat-it-api/commit/62990ab20eb3224c0e2a5def2a66c75730e00731))
* protect main branch ([#136](https://github.com/antoinezanardi/goat-it-api/issues/136)) ([e6abc7c](https://github.com/antoinezanardi/goat-it-api/commit/e6abc7cc33decbc005d8394e84c0f05ac4a64ea1))
* update linting configuration and disable consistent-type-imports for oxc ([#142](https://github.com/antoinezanardi/goat-it-api/issues/142)) ([78e7975](https://github.com/antoinezanardi/goat-it-api/commit/78e7975f33e5c6b2258f854c38c3a80f4b4bc04d))

## [1.5.0](https://github.com/antoinezanardi/goat-it-api/compare/v1.4.0...v1.5.0) (2025-11-07)

### 🚀 Features

* **acceptance-tests:** add initial setup for Cucumber acceptance tests ([#81](https://github.com/antoinezanardi/goat-it-api/issues/81)) ([6b4cbe0](https://github.com/antoinezanardi/goat-it-api/commit/6b4cbe035095b5bf3afcdd3e4b2f5470ea505048)), closes [#71](https://github.com/antoinezanardi/goat-it-api/issues/71)
* **database:** set up Mongoose integration with connection options and service ([#125](https://github.com/antoinezanardi/goat-it-api/issues/125)) ([229a4b3](https://github.com/antoinezanardi/goat-it-api/commit/229a4b3176aef30ee91bd6f77bc1f77f3132ea02)), closes [#26](https://github.com/antoinezanardi/goat-it-api/issues/26) [/#diff-296aeea4842ae95e943859bfd19e84ffeaceb94e9e63940d0b15767fad44e2e2R1-R47](https://github.com/antoinezanardi///issues/diff-296aeea4842ae95e943859bfd19e84ffeaceb94e9e63940d0b15767fad44e2e2R1-R47) [/#diff-5c3fa597431eda03ac3339ae6bf7f05e1a50d6fc7333679ec38e21b337cb6721R135-R158](https://github.com/antoinezanardi///issues/diff-5c3fa597431eda03ac3339ae6bf7f05e1a50d6fc7333679ec38e21b337cb6721R135-R158) [/#diff-cb70a18694c78688683700ab6fbd7fffcc2bca4255877678e3fdeadfb1174e52R101-R141](https://github.com/antoinezanardi///issues/diff-cb70a18694c78688683700ab6fbd7fffcc2bca4255877678e3fdeadfb1174e52R101-R141) [/#diff-f1d084efa26a0f0f45c8ba872e6dc750a73daca60a47dfa42121b28eda7e32b3R1-R31](https://github.com/antoinezanardi///issues/diff-f1d084efa26a0f0f45c8ba872e6dc750a73daca60a47dfa42121b28eda7e32b3R1-R31) [/#diff-5c3fa597431eda03ac3339ae6bf7f05e1a50d6fc7333679ec38e21b337cb6721R61-R77](https://github.com/antoinezanardi///issues/diff-5c3fa597431eda03ac3339ae6bf7f05e1a50d6fc7333679ec38e21b337cb6721R61-R77) [/#diff-31b003cdac55f94b427172840cc9ff94acdbed29d3bf05d8e2d99623f79a4be7R1-R109](https://github.com/antoinezanardi///issues/diff-31b003cdac55f94b427172840cc9ff94acdbed29d3bf05d8e2d99623f79a4be7R1-R109) [/#diff-cb70a18694c78688683700ab6fbd7fffcc2bca4255877678e3fdeadfb1174e52R101-R141](https://github.com/antoinezanardi///issues/diff-cb70a18694c78688683700ab6fbd7fffcc2bca4255877678e3fdeadfb1174e52R101-R141) [/#diff-cb70a18694c78688683700ab6fbd7fffcc2bca4255877678e3fdeadfb1174e52R64-R73](https://github.com/antoinezanardi///issues/diff-cb70a18694c78688683700ab6fbd7fffcc2bca4255877678e3fdeadfb1174e52R64-R73) [/#diff-de3c15f020dfb6afd97bbf4b8627f99f5132ef6f246a18a6e4df69eb4e0d06ddR1-R23](https://github.com/antoinezanardi///issues/diff-de3c15f020dfb6afd97bbf4b8627f99f5132ef6f246a18a6e4df69eb4e0d06ddR1-R23) [/#diff-5ab7748e71a6c8705d984bb591cf91e508b998ad820a9f1c8d78ca604afe3c78R1-R12](https://github.com/antoinezanardi///issues/diff-5ab7748e71a6c8705d984bb591cf91e508b998ad820a9f1c8d78ca604afe3c78R1-R12) [/#diff-401e164cba14dfab97b30cd889bc38a80d8433e9a61a90a55604247178fe276aL2-R6](https://github.com/antoinezanardi///issues/diff-401e164cba14dfab97b30cd889bc38a80d8433e9a61a90a55604247178fe276aL2-R6) [/#diff-26691f443fc3c72dce19c3dc3e789ee610a18b82104a82627b7d4e5360902853R1-R12](https://github.com/antoinezanardi///issues/diff-26691f443fc3c72dce19c3dc3e789ee610a18b82104a82627b7d4e5360902853R1-R12) [/#diff-1d26e7cb959358b201a91ac3674eaf8aa4271d17bfeb7ecf90ed15b6f4f51dbcR1-R12](https://github.com/antoinezanardi///issues/diff-1d26e7cb959358b201a91ac3674eaf8aa4271d17bfeb7ecf90ed15b6f4f51dbcR1-R12) [/#diff-cb6ddaf51ba0a30a46516235ca0a808fc1aad295de6980ab3d80dcf52a9b75ebR1-R12](https://github.com/antoinezanardi///issues/diff-cb6ddaf51ba0a30a46516235ca0a808fc1aad295de6980ab3d80dcf52a9b75ebR1-R12) [/#diff-41ba4ceb528c97270a478148d515bed08e92911322ecca80bcbb9d65007a55b8R1-R12](https://github.com/antoinezanardi///issues/diff-41ba4ceb528c97270a478148d515bed08e92911322ecca80bcbb9d65007a55b8R1-R12) [/#diff-01478448a206122615c2765b016414bb533c8a07a95319634261eaca1cf502bdR1-R12](https://github.com/antoinezanardi///issues/diff-01478448a206122615c2765b016414bb533c8a07a95319634261eaca1cf502bdR1-R12) [/#diff-56878ca3f99915e163636b7099cc16f73e0ee36b6eaae75b56d928a9ce8ed49fR1-R12](https://github.com/antoinezanardi///issues/diff-56878ca3f99915e163636b7099cc16f73e0ee36b6eaae75b56d928a9ce8ed49fR1-R12) [/#diff-6bce7dec9a743d83f694dc6a2b7bf7fb230411418bcf30599cddbf54b57640fbR1-R12](https://github.com/antoinezanardi///issues/diff-6bce7dec9a743d83f694dc6a2b7bf7fb230411418bcf30599cddbf54b57640fbR1-R12) [/#diff-f4a872215bebd247c18cd1c414bf23dea9ab69ebc49321b4016853994a987a43R1-R12](https://github.com/antoinezanardi///issues/diff-f4a872215bebd247c18cd1c414bf23dea9ab69ebc49321b4016853994a987a43R1-R12) [/#diff-faa5a3896cc4bab6e7005dd4be15a84683981804045a3fe606ad69176cb2bbedL2-R6](https://github.com/antoinezanardi///issues/diff-faa5a3896cc4bab6e7005dd4be15a84683981804045a3fe606ad69176cb2bbedL2-R6) [/#diff-6cfaeec3be3c46c7bfde8b2da5a27144c797b81baecf4b4704defefba2960fdbR1-R12](https://github.com/antoinezanardi///issues/diff-6cfaeec3be3c46c7bfde8b2da5a27144c797b81baecf4b4704defefba2960fdbR1-R12) [/#diff-227c2c26cb2ee0ce0f46a320fc48fbcbdf21801a57f59161b1d0861e8aad55f5R1-R11](https://github.com/antoinezanardi///issues/diff-227c2c26cb2ee0ce0f46a320fc48fbcbdf21801a57f59161b1d0861e8aad55f5R1-R11) [/#diff-c0f93b6ec1bb8a9771fe87219aa22843985ba0cd27a23689b7be274bfb7baf57R5-R10](https://github.com/antoinezanardi///issues/diff-c0f93b6ec1bb8a9771fe87219aa22843985ba0cd27a23689b7be274bfb7baf57R5-R10)
* **docker:** add support for multi-platform Docker builds ([#88](https://github.com/antoinezanardi/goat-it-api/issues/88)) ([9d7216a](https://github.com/antoinezanardi/goat-it-api/commit/9d7216ad59cf392a374b1ad93b43f618d1548fad))
* **lint:** integrate Oxlint for enhanced linting capabilities ([#100](https://github.com/antoinezanardi/goat-it-api/issues/100)) ([01552ad](https://github.com/antoinezanardi/goat-it-api/commit/01552ade9dfc2549041c0c0570aa0457d309d3f1)), closes [#25](https://github.com/antoinezanardi/goat-it-api/issues/25) [/#diff-7ae45ad102eab3b6d7e7896acd08c427a9b25b346470d7bc6507b6481575d519R123-R132](https://github.com/antoinezanardi///issues/diff-7ae45ad102eab3b6d7e7896acd08c427a9b25b346470d7bc6507b6481575d519R123-R132) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR135-R140](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR135-R140) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR1313-R1382](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR1313-R1382) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR2942-R2944](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR2942-R2944) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR7107-R7148](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR7107-R7148) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR8891-R8894](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR8891-R8894) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR10343-R10363](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR10343-R10363) [/#diff-3202509a51dddde1968b20a04dfcedc90615eb6681cca0cda5f43a418a516857R1-R2](https://github.com/antoinezanardi///issues/diff-3202509a51dddde1968b20a04dfcedc90615eb6681cca0cda5f43a418a516857R1-R2) [/#diff-3202509a51dddde1968b20a04dfcedc90615eb6681cca0cda5f43a418a516857R36-R37](https://github.com/antoinezanardi///issues/diff-3202509a51dddde1968b20a04dfcedc90615eb6681cca0cda5f43a418a516857R36-R37) [/#diff-6cfaeec3be3c46c7bfde8b2da5a27144c797b81baecf4b4704defefba2960fdbR1-R12](https://github.com/antoinezanardi///issues/diff-6cfaeec3be3c46c7bfde8b2da5a27144c797b81baecf4b4704defefba2960fdbR1-R12) [/#diff-41ba4ceb528c97270a478148d515bed08e92911322ecca80bcbb9d65007a55b8L2-R6](https://github.com/antoinezanardi///issues/diff-41ba4ceb528c97270a478148d515bed08e92911322ecca80bcbb9d65007a55b8L2-R6) [/#diff-01478448a206122615c2765b016414bb533c8a07a95319634261eaca1cf502bdR1-R12](https://github.com/antoinezanardi///issues/diff-01478448a206122615c2765b016414bb533c8a07a95319634261eaca1cf502bdR1-R12) [/#diff-56878ca3f99915e163636b7099cc16f73e0ee36b6eaae75b56d928a9ce8ed49fR1-R12](https://github.com/antoinezanardi///issues/diff-56878ca3f99915e163636b7099cc16f73e0ee36b6eaae75b56d928a9ce8ed49fR1-R12) [/#diff-6bce7dec9a743d83f694dc6a2b7bf7fb230411418bcf30599cddbf54b57640fbR1-R12](https://github.com/antoinezanardi///issues/diff-6bce7dec9a743d83f694dc6a2b7bf7fb230411418bcf30599cddbf54b57640fbR1-R12) [/#diff-f4a872215bebd247c18cd1c414bf23dea9ab69ebc49321b4016853994a987a43L2-R6](https://github.com/antoinezanardi///issues/diff-f4a872215bebd247c18cd1c414bf23dea9ab69ebc49321b4016853994a987a43L2-R6) [/#diff-d10840efcf667ebef35d6bb1b17b3db732746f13b17a55e8c97e4b87b5eddb40R1-R12](https://github.com/antoinezanardi///issues/diff-d10840efcf667ebef35d6bb1b17b3db732746f13b17a55e8c97e4b87b5eddb40R1-R12)
* **logger:** integrate Pino logger for improved logging ([#90](https://github.com/antoinezanardi/goat-it-api/issues/90)) ([d2f2dcd](https://github.com/antoinezanardi/goat-it-api/commit/d2f2dcd94aac1552f08a1eed4e9bed765fd55365)), closes [#21](https://github.com/antoinezanardi/goat-it-api/issues/21)
* **swagger:** add Swagger documentation setup and constants ([#116](https://github.com/antoinezanardi/goat-it-api/issues/116)) ([23fab43](https://github.com/antoinezanardi/goat-it-api/commit/23fab43d5e2e51c03a18e01a52e1efcf1f4578fa)), closes [#108](https://github.com/antoinezanardi/goat-it-api/issues/108) [/#diff-7ae45ad102eab3b6d7e7896acd08c427a9b25b346470d7bc6507b6481575d519R146-R150](https://github.com/antoinezanardi///issues/diff-7ae45ad102eab3b6d7e7896acd08c427a9b25b346470d7bc6507b6481575d519R146-R150) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL19-R25](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL19-R25) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR1266-R1282](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR1266-R1282) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR7180-R7194](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR7180-R7194) [/#diff-7ae45ad102eab3b6d7e7896acd08c427a9b25b346470d7bc6507b6481575d519R146-R150](https://github.com/antoinezanardi///issues/diff-7ae45ad102eab3b6d7e7896acd08c427a9b25b346470d7bc6507b6481575d519R146-R150) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR11-R13](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR11-R13) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL19-R25](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL19-R25) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR851-R856](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR851-R856) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR6761-R6777](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR6761-R6777) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR7155-R7156](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR7155-R7156) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR5270-R5272](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR5270-R5272) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR7180-R7194](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR7180-R7194) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR11412-R11415](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR11412-R11415) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR1235-R1247](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR1235-R1247) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL7033-R7143](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL7033-R7143) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL19-R25](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL19-R25) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL7033-R7143](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL7033-R7143) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR7155-R7156](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR7155-R7156) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR817-R819](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR817-R819) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR851-R856](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR851-R856) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR1075-R1081](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR1075-R1081) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR1577-R1579](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR1577-R1579) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR2848-R2851](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR2848-R2851) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR2974-R2976](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR2974-R2976) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR3538-R3541](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR3538-R3541) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR5018-R5020](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR5018-R5020) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR5140-R5143](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR5140-R5143) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR5372-R5375](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR5372-R5375) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR6717-R6718](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR6717-R6718) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR6997-R7000](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR6997-R7000) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR7418-R7419](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR7418-R7419) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR8858-R8859](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR8858-R8859) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR9050-R9051](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR9050-R9051) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR9741-R9748](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR9741-R9748) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR11156-R11157](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR11156-R11157) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR11274-R11275](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR11274-R11275) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR11511-R11512](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbR11511-R11512)

### 🐛 Bug Fixes

* **deps:** update nest monorepo to ^11.1.8 ([#83](https://github.com/antoinezanardi/goat-it-api/issues/83)) ([9224d3e](https://github.com/antoinezanardi/goat-it-api/commit/9224d3e722d56a14891838650d5f0692e5fa968f))
* **linter:** update linting rules and import statements in acceptance tests ([#126](https://github.com/antoinezanardi/goat-it-api/issues/126)) ([cd19519](https://github.com/antoinezanardi/goat-it-api/commit/cd19519363361701a0195a42d6615cdbb7f2987c)), closes [/#diff-38ac13cb0ea274035609dfd983cfdbf44f902fb6a72d5591c9410a49939f70efL62-R62](https://github.com/antoinezanardi///issues/diff-38ac13cb0ea274035609dfd983cfdbf44f902fb6a72d5591c9410a49939f70efL62-R62) [/#diff-0650b1fb982b8465ef30ae5905261ec14980c9e143bc4fca73b99dd85b1b7f54L8-R8](https://github.com/antoinezanardi///issues/diff-0650b1fb982b8465ef30ae5905261ec14980c9e143bc4fca73b99dd85b1b7f54L8-R8) [/#diff-ec8271ebf7c770e8d2cae7bc1e52035513b3b6dd7247ab9d7c7ba2396655933bL149-R152](https://github.com/antoinezanardi///issues/diff-ec8271ebf7c770e8d2cae7bc1e52035513b3b6dd7247ab9d7c7ba2396655933bL149-R152) [/#diff-0650b1fb982b8465ef30ae5905261ec14980c9e143bc4fca73b99dd85b1b7f54L478-R485](https://github.com/antoinezanardi///issues/diff-0650b1fb982b8465ef30ae5905261ec14980c9e143bc4fca73b99dd85b1b7f54L478-R485) [/#diff-0650b1fb982b8465ef30ae5905261ec14980c9e143bc4fca73b99dd85b1b7f54L986-R993](https://github.com/antoinezanardi///issues/diff-0650b1fb982b8465ef30ae5905261ec14980c9e143bc4fca73b99dd85b1b7f54L986-R993) [/#diff-0650b1fb982b8465ef30ae5905261ec14980c9e143bc4fca73b99dd85b1b7f54L1002-R1009](https://github.com/antoinezanardi///issues/diff-0650b1fb982b8465ef30ae5905261ec14980c9e143bc4fca73b99dd85b1b7f54L1002-R1009) [/#diff-0650b1fb982b8465ef30ae5905261ec14980c9e143bc4fca73b99dd85b1b7f54L1021-R1028](https://github.com/antoinezanardi///issues/diff-0650b1fb982b8465ef30ae5905261ec14980c9e143bc4fca73b99dd85b1b7f54L1021-R1028) [/#diff-0650b1fb982b8465ef30ae5905261ec14980c9e143bc4fca73b99dd85b1b7f54L1037-R1044](https://github.com/antoinezanardi///issues/diff-0650b1fb982b8465ef30ae5905261ec14980c9e143bc4fca73b99dd85b1b7f54L1037-R1044) [/#diff-8541e33422728fa261fc994ea0d9e252bae68284a57e460bdcff4c4eb132a25aL3-R6](https://github.com/antoinezanardi///issues/diff-8541e33422728fa261fc994ea0d9e252bae68284a57e460bdcff4c4eb132a25aL3-R6) [/#diff-d7ca330610136c52761d7479b74f2ac8e59caf7d445ebf29b40e8e10d79ec290L1-R7](https://github.com/antoinezanardi///issues/diff-d7ca330610136c52761d7479b74f2ac8e59caf7d445ebf29b40e8e10d79ec290L1-R7)

### 📖 Docs

* **agents:** add comprehensive agent guidelines and project overview ([#75](https://github.com/antoinezanardi/goat-it-api/issues/75)) ([87b2fda](https://github.com/antoinezanardi/goat-it-api/commit/87b2fda721fc1b426081888e8a02fb94084fdb75)), closes [#58](https://github.com/antoinezanardi/goat-it-api/issues/58)
* enhance README with detailed project information and badges ([#106](https://github.com/antoinezanardi/goat-it-api/issues/106)) ([57127d3](https://github.com/antoinezanardi/goat-it-api/commit/57127d377eadf6c3243ebab7ec138aa3f3babbb0)), closes [#98](https://github.com/antoinezanardi/goat-it-api/issues/98)

### 🔁 CI

* **badges:** add badge generation step to CI workflows ([#97](https://github.com/antoinezanardi/goat-it-api/issues/97)) ([0259c55](https://github.com/antoinezanardi/goat-it-api/commit/0259c552c27991295194fe0cdf3ed3bd9f5cfbfc)), closes [#94](https://github.com/antoinezanardi/goat-it-api/issues/94)
* **build:** set timeout for Docker build to 10 minutes ([#93](https://github.com/antoinezanardi/goat-it-api/issues/93)) ([a3c6b50](https://github.com/antoinezanardi/goat-it-api/commit/a3c6b500841a27b44628636f87e1e868f00e66f3))
* **sonarcloud:** update workflow to skip analysis on Renovate bot ([#80](https://github.com/antoinezanardi/goat-it-api/issues/80)) ([25a1ab4](https://github.com/antoinezanardi/goat-it-api/commit/25a1ab4e002d0d5b1cb441c85826cfacd618fdc9))

### 🧹 Chore

* **coderabbit:** enable code guidelines in configuration ([#79](https://github.com/antoinezanardi/goat-it-api/issues/79)) ([13d9d53](https://github.com/antoinezanardi/goat-it-api/commit/13d9d5387432d726ba909afe924a0de528e07f3b))
* **deps:** remove unused TypeScript dependencies ([#99](https://github.com/antoinezanardi/goat-it-api/issues/99)) ([a02ed4d](https://github.com/antoinezanardi/goat-it-api/commit/a02ed4db3595a21c9160c6705987f61c2780b133)), closes [/#diff-7ae45ad102eab3b6d7e7896acd08c427a9b25b346470d7bc6507b6481575d519L128-L131](https://github.com/antoinezanardi///issues/diff-7ae45ad102eab3b6d7e7896acd08c427a9b25b346470d7bc6507b6481575d519L128-L131) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL144-L155](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL144-L155) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL488-L491](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL488-L491) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL5227-L5247](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL5227-L5247) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL6168-L6171](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL6168-L6171) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL11212-L11241](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL11212-L11241) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL1055-L1057](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL1055-L1057) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL1663-L1674](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL1663-L1674) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL2052-L2055](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL2052-L2055) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL2155-L2157](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL2155-L2157) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL2603-L2605](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL2603-L2605) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL3990-L3992](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL3990-L3992) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL5439-L5441](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL5439-L5441) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL5677-L5680](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL5677-L5680) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL6822-L6826](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL6822-L6826) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL7461-L7468](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL7461-L7468) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL7941-L7944](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL7941-L7944) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL8022-L8023](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL8022-L8023) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL8475-L8476](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL8475-L8476) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL10026-L10027](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL10026-L10027) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL11449-L11450](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL11449-L11450) [/#diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL11711-L11712](https://github.com/antoinezanardi///issues/diff-32824c984905bb02bc7ffcef96a77addd1f1602cff71a11fbbfdd7f53ee026bbL11711-L11712)
* **deps:** update actions/upload-artifact action to v5 ([#87](https://github.com/antoinezanardi/goat-it-api/issues/87)) ([541db7f](https://github.com/antoinezanardi/goat-it-api/commit/541db7fb8bb260aa454316384bf7856ab6623470))
* **deps:** update dependency @swc/cli to ^0.7.9 ([#120](https://github.com/antoinezanardi/goat-it-api/issues/120)) ([39f0371](https://github.com/antoinezanardi/goat-it-api/commit/39f037134ddd5e6f0a0da2d4a0f2e1a1a63ccfd8))
* **deps:** update dependency @swc/core to ^1.14.0 ([#102](https://github.com/antoinezanardi/goat-it-api/issues/102)) ([3f310e8](https://github.com/antoinezanardi/goat-it-api/commit/3f310e8462f3b6e1b5c9ce91ae2ebebebf0b5af2))
* **deps:** update dependency @swc/core to ^1.15.0 ([#117](https://github.com/antoinezanardi/goat-it-api/issues/117)) ([64ef4df](https://github.com/antoinezanardi/goat-it-api/commit/64ef4df1e04bfe75d613eeeb759f1d4a4ecac952))
* **deps:** update dependency @types/node to ^24.10.0 ([#114](https://github.com/antoinezanardi/goat-it-api/issues/114)) ([280eb84](https://github.com/antoinezanardi/goat-it-api/commit/280eb8479b747f636faac5de63d752c5fc820f8f))
* **deps:** update dependency @vitest/eslint-plugin to ^1.3.25 ([#82](https://github.com/antoinezanardi/goat-it-api/issues/82)) ([a500f1f](https://github.com/antoinezanardi/goat-it-api/commit/a500f1f90f11cbba7e5b0da486d8dd0beb5d1e96))
* **deps:** update dependency @vitest/eslint-plugin to ^1.3.26 ([#86](https://github.com/antoinezanardi/goat-it-api/issues/86)) ([0ece625](https://github.com/antoinezanardi/goat-it-api/commit/0ece6256e45780e3dbb2d8c226fcadd80c820424))
* **deps:** update dependency @vitest/eslint-plugin to ^1.4.0 ([#107](https://github.com/antoinezanardi/goat-it-api/issues/107)) ([5e00370](https://github.com/antoinezanardi/goat-it-api/commit/5e003701ace39dc79dd554b5edb7fb8f552724da))
* **deps:** update dependency @vitest/eslint-plugin to ^1.4.1 ([#121](https://github.com/antoinezanardi/goat-it-api/issues/121)) ([32a6f85](https://github.com/antoinezanardi/goat-it-api/commit/32a6f85d9c941174c80a3e0e542c1c705ace50a8))
* **deps:** update dependency eslint to ^9.39.0 ([#111](https://github.com/antoinezanardi/goat-it-api/issues/111)) ([d48cd81](https://github.com/antoinezanardi/goat-it-api/commit/d48cd81ac5c0a771839c22d0efcd02355e1e83ab))
* **deps:** update dependency eslint-plugin-oxlint to v1.25.0 ([#103](https://github.com/antoinezanardi/goat-it-api/issues/103)) ([a96c4d2](https://github.com/antoinezanardi/goat-it-api/commit/a96c4d2b1fe3dbf6f586d238281fd8440c4a76cb))
* **deps:** update dependency eslint-plugin-unicorn to v62 ([#77](https://github.com/antoinezanardi/goat-it-api/issues/77)) ([b76734e](https://github.com/antoinezanardi/goat-it-api/commit/b76734e9c5990be7dc5145c2cb1fc7c7b4a7c646))
* **deps:** update dependency ofetch to ^1.5.0 ([#89](https://github.com/antoinezanardi/goat-it-api/issues/89)) ([49e85e6](https://github.com/antoinezanardi/goat-it-api/commit/49e85e678a3feec0321fd74844be8b3d5f84ef76))
* **deps:** update dependency ofetch to ^1.5.1 ([#112](https://github.com/antoinezanardi/goat-it-api/issues/112)) ([3637a7c](https://github.com/antoinezanardi/goat-it-api/commit/3637a7cb1a60bc80e48e70ca41b362966f6609e8))
* **deps:** update dependency oxlint-tsgolint to ^0.5.0 ([#118](https://github.com/antoinezanardi/goat-it-api/issues/118)) ([b161a1d](https://github.com/antoinezanardi/goat-it-api/commit/b161a1dbc32e4c31b9f49b282f27bb2df95b9a4c))
* **deps:** update dependency oxlint-tsgolint to ^0.5.1 ([#123](https://github.com/antoinezanardi/goat-it-api/issues/123)) ([d049abf](https://github.com/antoinezanardi/goat-it-api/commit/d049abfb8306c9b52023b2b485bb366f5cd16ac4))
* **deps:** update dependency rimraf to ^6.1.0 ([#109](https://github.com/antoinezanardi/goat-it-api/issues/109)) ([32b58a9](https://github.com/antoinezanardi/goat-it-api/commit/32b58a91a9d9ef573d1b8e0a89531a545bb77288))
* **deps:** update node.js to >=24.11.0 ([#91](https://github.com/antoinezanardi/goat-it-api/issues/91)) ([b451111](https://github.com/antoinezanardi/goat-it-api/commit/b451111c7cdc18e3520915e17800ef1274524078))
* **deps:** update node.js to v24.11.0 ([#95](https://github.com/antoinezanardi/goat-it-api/issues/95)) ([700b1a9](https://github.com/antoinezanardi/goat-it-api/commit/700b1a9a29de244051c9f91c27b099dc0fa22010))
* **deps:** update Oxlint and Oxlint-tsgolint ([#105](https://github.com/antoinezanardi/goat-it-api/issues/105)) ([8f67555](https://github.com/antoinezanardi/goat-it-api/commit/8f675554a2c161d59fd814f08d14d0a4531ba10f)), closes [/#diff-f1d084efa26a0f0f45c8ba872e6dc750a73daca60a47dfa42121b28eda7e32b3R1-R31](https://github.com/antoinezanardi///issues/diff-f1d084efa26a0f0f45c8ba872e6dc750a73daca60a47dfa42121b28eda7e32b3R1-R31) [/#diff-296aeea4842ae95e943859bfd19e84ffeaceb94e9e63940d0b15767fad44e2e2R1-R47](https://github.com/antoinezanardi///issues/diff-296aeea4842ae95e943859bfd19e84ffeaceb94e9e63940d0b15767fad44e2e2R1-R47) [/#diff-31b003cdac55f94b427172840cc9ff94acdbed29d3bf05d8e2d99623f79a4be7R1-R109](https://github.com/antoinezanardi///issues/diff-31b003cdac55f94b427172840cc9ff94acdbed29d3bf05d8e2d99623f79a4be7R1-R109) [/#diff-5c3fa597431eda03ac3339ae6bf7f05e1a50d6fc7333679ec38e21b337cb6721R61-R77](https://github.com/antoinezanardi///issues/diff-5c3fa597431eda03ac3339ae6bf7f05e1a50d6fc7333679ec38e21b337cb6721R61-R77) [/#diff-5c3fa597431eda03ac3339ae6bf7f05e1a50d6fc7333679ec38e21b337cb6721R135-R158](https://github.com/antoinezanardi///issues/diff-5c3fa597431eda03ac3339ae6bf7f05e1a50d6fc7333679ec38e21b337cb6721R135-R158) [/#diff-cb70a18694c78688683700ab6fbd7fffcc2bca4255877678e3fdeadfb1174e52R64-R73](https://github.com/antoinezanardi///issues/diff-cb70a18694c78688683700ab6fbd7fffcc2bca4255877678e3fdeadfb1174e52R64-R73) [/#diff-cb70a18694c78688683700ab6fbd7fffcc2bca4255877678e3fdeadfb1174e52R101-R141](https://github.com/antoinezanardi///issues/diff-cb70a18694c78688683700ab6fbd7fffcc2bca4255877678e3fdeadfb1174e52R101-R141) [/#diff-de3c15f020dfb6afd97bbf4b8627f99f5132ef6f246a18a6e4df69eb4e0d06ddR1-R23](https://github.com/antoinezanardi///issues/diff-de3c15f020dfb6afd97bbf4b8627f99f5132ef6f246a18a6e4df69eb4e0d06ddR1-R23) [/#diff-26691f443fc3c72dce19c3dc3e789ee610a18b82104a82627b7d4e5360902853R1-R12](https://github.com/antoinezanardi///issues/diff-26691f443fc3c72dce19c3dc3e789ee610a18b82104a82627b7d4e5360902853R1-R12) [/#diff-1d26e7cb959358b201a91ac3674eaf8aa4271d17bfeb7ecf90ed15b6f4f51dbcR1-R12](https://github.com/antoinezanardi///issues/diff-1d26e7cb959358b201a91ac3674eaf8aa4271d17bfeb7ecf90ed15b6f4f51dbcR1-R12) [/#diff-401e164cba14dfab97b30cd889bc38a80d8433e9a61a90a55604247178fe276aR1-R12](https://github.com/antoinezanardi///issues/diff-401e164cba14dfab97b30cd889bc38a80d8433e9a61a90a55604247178fe276aR1-R12) [/#diff-faa5a3896cc4bab6e7005dd4be15a84683981804045a3fe606ad69176cb2bbedL2-R6](https://github.com/antoinezanardi///issues/diff-faa5a3896cc4bab6e7005dd4be15a84683981804045a3fe606ad69176cb2bbedL2-R6) [/#diff-5ab7748e71a6c8705d984bb591cf91e508b998ad820a9f1c8d78ca604afe3c78R1-R12](https://github.com/antoinezanardi///issues/diff-5ab7748e71a6c8705d984bb591cf91e508b998ad820a9f1c8d78ca604afe3c78R1-R12) [/#diff-41ba4ceb528c97270a478148d515bed08e92911322ecca80bcbb9d65007a55b8R1-R12](https://github.com/antoinezanardi///issues/diff-41ba4ceb528c97270a478148d515bed08e92911322ecca80bcbb9d65007a55b8R1-R12) [/#diff-01478448a206122615c2765b016414bb533c8a07a95319634261eaca1cf502bdR1-R12](https://github.com/antoinezanardi///issues/diff-01478448a206122615c2765b016414bb533c8a07a95319634261eaca1cf502bdR1-R12) [/#diff-56878ca3f99915e163636b7099cc16f73e0ee36b6eaae75b56d928a9ce8ed49fR1-R12](https://github.com/antoinezanardi///issues/diff-56878ca3f99915e163636b7099cc16f73e0ee36b6eaae75b56d928a9ce8ed49fR1-R12) [/#diff-6bce7dec9a743d83f694dc6a2b7bf7fb230411418bcf30599cddbf54b57640fbR1-R12](https://github.com/antoinezanardi///issues/diff-6bce7dec9a743d83f694dc6a2b7bf7fb230411418bcf30599cddbf54b57640fbR1-R12) [/#diff-f4a872215bebd247c18cd1c414bf23dea9ab69ebc49321b4016853994a987a43R1-R12](https://github.com/antoinezanardi///issues/diff-f4a872215bebd247c18cd1c414bf23dea9ab69ebc49321b4016853994a987a43R1-R12) [/#diff-4b2940c7dff4b9fe5914d71447c27d387eb1e0cec558bc37b22e8a8cdfcb627eL6-R6](https://github.com/antoinezanardi///issues/diff-4b2940c7dff4b9fe5914d71447c27d387eb1e0cec558bc37b22e8a8cdfcb627eL6-R6) [/#diff-6cfaeec3be3c46c7bfde8b2da5a27144c797b81baecf4b4704defefba2960fdbR1-R12](https://github.com/antoinezanardi///issues/diff-6cfaeec3be3c46c7bfde8b2da5a27144c797b81baecf4b4704defefba2960fdbR1-R12)
* **deps:** update oxlint monorepo to v1.26.0 ([#122](https://github.com/antoinezanardi/goat-it-api/issues/122)) ([0586cf1](https://github.com/antoinezanardi/goat-it-api/commit/0586cf189ed22d680379541fa86039a06505c738))
* **deps:** update pnpm to v10.20.0 ([#92](https://github.com/antoinezanardi/goat-it-api/issues/92)) ([b7bd4bf](https://github.com/antoinezanardi/goat-it-api/commit/b7bd4bf70dccc11d2b8e1687ac4f54da06e73ff3))
* **deps:** update stryker-js monorepo to ^9.3.0 ([#96](https://github.com/antoinezanardi/goat-it-api/issues/96)) ([521d27c](https://github.com/antoinezanardi/goat-it-api/commit/521d27ca8e2b213eefa318f37be1dd7fddb98b73))
* **deps:** update typescript-eslint monorepo to ^8.46.3 ([#115](https://github.com/antoinezanardi/goat-it-api/issues/115)) ([09e2224](https://github.com/antoinezanardi/goat-it-api/commit/09e22246a093159117c45bf2cf6e8677b8cfa967))
* **deps:** update vitest monorepo to ^4.0.4 ([#84](https://github.com/antoinezanardi/goat-it-api/issues/84)) ([c3ddb76](https://github.com/antoinezanardi/goat-it-api/commit/c3ddb76659a918d479f2c46f8d8d38d37e16ccfc))
* **deps:** update vitest monorepo to ^4.0.5 ([#101](https://github.com/antoinezanardi/goat-it-api/issues/101)) ([680af64](https://github.com/antoinezanardi/goat-it-api/commit/680af64a9831755cf60e9186f1536c86953797f9))
* **deps:** update vitest monorepo to ^4.0.6 ([#110](https://github.com/antoinezanardi/goat-it-api/issues/110)) ([82f52cc](https://github.com/antoinezanardi/goat-it-api/commit/82f52cc3010fa196041f72202c071504ac6e8cfd))
* **deps:** update vitest monorepo to ^4.0.7 ([#119](https://github.com/antoinezanardi/goat-it-api/issues/119)) ([e528b82](https://github.com/antoinezanardi/goat-it-api/commit/e528b82072cb33b464b8eee1956177e5e60d6698))
* **deps:** update vitest monorepo to ^4.0.8 ([#124](https://github.com/antoinezanardi/goat-it-api/issues/124)) ([784f4fe](https://github.com/antoinezanardi/goat-it-api/commit/784f4febdff1f4d8f4138d1e3d29b2707a43bf5f))

## [1.4.0](https://github.com/antoinezanardi/goat-it-api/compare/v1.3.0...v1.4.0) (2025-10-25)

### 🚀 Features

* **faker:** add factories library ([#70](https://github.com/antoinezanardi/goat-it-api/issues/70)) ([b441508](https://github.com/antoinezanardi/goat-it-api/commit/b441508d520809807e82908595773a62e7e9af04)), closes [#64](https://github.com/antoinezanardi/goat-it-api/issues/64)
* **sonarcloud:** add SonarCloud analysis workflow and configuration ([#73](https://github.com/antoinezanardi/goat-it-api/issues/73)) ([c6d1ce6](https://github.com/antoinezanardi/goat-it-api/commit/c6d1ce64776f65cae8abfd162a0bd54ef3bbc60c)), closes [#31](https://github.com/antoinezanardi/goat-it-api/issues/31)

### ✅ Tests

* **mocks:** add basic mocking configuration ([#72](https://github.com/antoinezanardi/goat-it-api/issues/72)) ([beb72e9](https://github.com/antoinezanardi/goat-it-api/commit/beb72e96fc614829ffa28ccd98bafa21d86f203a))

### 🧹 Chore

* **deps:** update github artifact actions (major) ([#68](https://github.com/antoinezanardi/goat-it-api/issues/68)) ([9610855](https://github.com/antoinezanardi/goat-it-api/commit/96108559d2f244709250c6dc8c41920bf32b5788))

## [1.3.0](https://github.com/antoinezanardi/goat-it-api/compare/v1.2.0...v1.3.0) (2025-10-24)

### 🚀 Features

* **app:** implement API metadata root endpoint ([#61](https://github.com/antoinezanardi/goat-it-api/issues/61)) ([092b2d1](https://github.com/antoinezanardi/goat-it-api/commit/092b2d171b8a6b092e8b1ab40a7234f3e6ca2381))
* **eslint:** add ESLint configuration files and update project linting setup ([#51](https://github.com/antoinezanardi/goat-it-api/issues/51)) ([2e82177](https://github.com/antoinezanardi/goat-it-api/commit/2e82177d3aa337ba352d905274d272223d02a216))
* **eslint:** add unicorn plugin and update ESLint configuration ([#56](https://github.com/antoinezanardi/goat-it-api/issues/56)) ([e2640b7](https://github.com/antoinezanardi/goat-it-api/commit/e2640b732783f2009acc1b8b377adbbd739386f6))

### 🐛 Bug Fixes

* **deps:** update nest monorepo to ^11.1.7 ([#46](https://github.com/antoinezanardi/goat-it-api/issues/46)) ([91bb2c2](https://github.com/antoinezanardi/goat-it-api/commit/91bb2c2741f9dfbe37b990fe97d991ad9d2997b0))

### 📖 Docs

* add contribution guide and CODEOWNERS file ([#48](https://github.com/antoinezanardi/goat-it-api/issues/48)) ([9c82e5d](https://github.com/antoinezanardi/goat-it-api/commit/9c82e5dd9d7decde5f9c5983fb856940ae9a48eb))

### 🧹 Chore

* **deps:** update dependency @swc/core to ^1.13.21 ([#62](https://github.com/antoinezanardi/goat-it-api/issues/62)) ([f5ce9db](https://github.com/antoinezanardi/goat-it-api/commit/f5ce9db5e18ad2e2b2209c51babc20565786e8f0))
* **deps:** update dependency @types/node to ^24.9.1 ([#45](https://github.com/antoinezanardi/goat-it-api/issues/45)) ([66d8482](https://github.com/antoinezanardi/goat-it-api/commit/66d848200663b95e5774fd9e0ce4886d8e25c6e0))
* **deps:** update dependency @vitest/eslint-plugin to ^1.3.24 ([#65](https://github.com/antoinezanardi/goat-it-api/issues/65)) ([f961fef](https://github.com/antoinezanardi/goat-it-api/commit/f961fef5b2f0814c1771f981d60e7e10d9bdfad9))
* **deps:** update node.js to >=24.10.0 ([#67](https://github.com/antoinezanardi/goat-it-api/issues/67)) ([3964b7d](https://github.com/antoinezanardi/goat-it-api/commit/3964b7d1d6d781db9290ec371511d5a6ba02660f))
* **deps:** update pnpm to v10.19.0 ([#49](https://github.com/antoinezanardi/goat-it-api/issues/49)) ([70c352c](https://github.com/antoinezanardi/goat-it-api/commit/70c352c1d8d8dfd64fbf7c377c7afd64d7690b95))
* **deps:** update vitest monorepo to ^4.0.1 ([#55](https://github.com/antoinezanardi/goat-it-api/issues/55)) ([ec2672e](https://github.com/antoinezanardi/goat-it-api/commit/ec2672ece0b83fec8aa94f1e956ffbc8058782b8))
* **deps:** update vitest monorepo to ^4.0.2 ([#60](https://github.com/antoinezanardi/goat-it-api/issues/60)) ([cb65009](https://github.com/antoinezanardi/goat-it-api/commit/cb65009a96959a9ffebd617804efeee72a500bc1))
* **deps:** update vitest monorepo to ^4.0.3 ([#63](https://github.com/antoinezanardi/goat-it-api/issues/63)) ([acd0745](https://github.com/antoinezanardi/goat-it-api/commit/acd07453acde7197093a8f106b2c36a027a54336))
* **deps:** update vitest monorepo to v4 (major) ([#54](https://github.com/antoinezanardi/goat-it-api/issues/54)) ([1ed3008](https://github.com/antoinezanardi/goat-it-api/commit/1ed3008291b5a9e1e1ca64d7ba9bc44c3a4eeba4))
* **git:** add pull request template ([#50](https://github.com/antoinezanardi/goat-it-api/issues/50)) ([69e0c46](https://github.com/antoinezanardi/goat-it-api/commit/69e0c4622732f2e0987e02ef8421305a304e0c8c))
* **lint:** configure lint-staged and update pre-commit hooks ([#57](https://github.com/antoinezanardi/goat-it-api/issues/57)) ([2317d40](https://github.com/antoinezanardi/goat-it-api/commit/2317d4009dd2ea9bde4ce233e118891625835a0b))
* **package:** update fields for contributors and funding ([#66](https://github.com/antoinezanardi/goat-it-api/issues/66)) ([8b9276e](https://github.com/antoinezanardi/goat-it-api/commit/8b9276e0afde2410d9e6b6d6966d4897f0b19804))

## [1.2.0](https://github.com/antoinezanardi/goat-it-api/compare/v1.1.0...v1.2.0) (2025-10-20)

### 🚀 Features

* **docker:** add multi-stage Dockerfile for development and production ([#40](https://github.com/antoinezanardi/goat-it-api/issues/40)) ([d33782a](https://github.com/antoinezanardi/goat-it-api/commit/d33782a4f063c3606582adb2724bcfcac71e02a1))
* **stryker:** add mutation testing configuration and scripts ([#36](https://github.com/antoinezanardi/goat-it-api/issues/36)) ([08ff38d](https://github.com/antoinezanardi/goat-it-api/commit/08ff38d3bf8c65c98c8bb501404b6c28b6f046af))

### 🔁 CI

* **docker:** configure staging environment for Docker image ([#44](https://github.com/antoinezanardi/goat-it-api/issues/44)) ([6f14ebc](https://github.com/antoinezanardi/goat-it-api/commit/6f14ebc3083ddb911b717c31b9cd59138b224864))

### 🧹 Chore

* **deps:** update actions/checkout action to v5 ([#42](https://github.com/antoinezanardi/goat-it-api/issues/42)) ([9350db2](https://github.com/antoinezanardi/goat-it-api/commit/9350db2484c93144ec50239d4e2e4d71bbf3a1ed))
* **deps:** update actions/download-artifact action to v5 ([#43](https://github.com/antoinezanardi/goat-it-api/issues/43)) ([2eb485c](https://github.com/antoinezanardi/goat-it-api/commit/2eb485c1e4031567c0d3f7ca55133152f184040f))
* **deps:** update actions/setup-node action to v6 ([#17](https://github.com/antoinezanardi/goat-it-api/issues/17)) ([9411428](https://github.com/antoinezanardi/goat-it-api/commit/9411428b1fbb098f8fadc02f7710b0c59ea4c682))
* **deps:** update dependency @types/node to ^24.8.0 ([#34](https://github.com/antoinezanardi/goat-it-api/issues/34)) ([896ec08](https://github.com/antoinezanardi/goat-it-api/commit/896ec083fdbd0cfd4fda01eef2755f4aa444c259))
* **deps:** update dependency @types/node to ^24.8.1 ([#35](https://github.com/antoinezanardi/goat-it-api/issues/35)) ([f3da93f](https://github.com/antoinezanardi/goat-it-api/commit/f3da93f3ace48a0ab87e9c106e8480d3e1d2313c))
* **deps:** update dependency @types/node to ^24.9.0 ([#41](https://github.com/antoinezanardi/goat-it-api/issues/41)) ([47c1a66](https://github.com/antoinezanardi/goat-it-api/commit/47c1a665663c9ea5eec793175e7c676acdc40272))
* **deps:** update dependency semantic-release to ^25.0.1 ([#38](https://github.com/antoinezanardi/goat-it-api/issues/38)) ([f7c4f84](https://github.com/antoinezanardi/goat-it-api/commit/f7c4f843d033ce33ba6d01bcde943ed6f2a32821))
* **deps:** update dependency semantic-release to v25 ([#32](https://github.com/antoinezanardi/goat-it-api/issues/32)) ([d55d3e9](https://github.com/antoinezanardi/goat-it-api/commit/d55d3e9cd8c83324e7dff4fb211c8308628c66e1))
* **deps:** update dependency unplugin-swc to ^1.5.8 ([#39](https://github.com/antoinezanardi/goat-it-api/issues/39)) ([1bfb533](https://github.com/antoinezanardi/goat-it-api/commit/1bfb533e387557c92adf6d5f917b741c29f82a6e))
* **deps:** update node.js to >=24.10.0 ([#37](https://github.com/antoinezanardi/goat-it-api/issues/37)) ([a0bdb0b](https://github.com/antoinezanardi/goat-it-api/commit/a0bdb0bb167473decf4f8445cfedc4c543249986))
* **deps:** update pnpm to v10.18.3 ([#18](https://github.com/antoinezanardi/goat-it-api/issues/18)) ([8179562](https://github.com/antoinezanardi/goat-it-api/commit/8179562d562ae451a431c10725cd1e5dc39d5a0c))

## [1.1.0](https://github.com/antoinezanardi/goat-it-api/compare/v1.0.0...v1.1.0) (2025-10-13)

### 🚀 Features

* **app:** initialize NestJS application with basic structure ([#8](https://github.com/antoinezanardi/goat-it-api/issues/8)) ([e166056](https://github.com/antoinezanardi/goat-it-api/commit/e1660560b3c631b55ab97fcdd203ed1650c0315b))
* **tests:** add initial Vitest configuration and server tests ([#11](https://github.com/antoinezanardi/goat-it-api/issues/11)) ([e9912e1](https://github.com/antoinezanardi/goat-it-api/commit/e9912e1136aaca69dedb7e74d03fd11af461e747))
* **tests:** add vitest coverage configuration ([#14](https://github.com/antoinezanardi/goat-it-api/issues/14)) ([75e2a8b](https://github.com/antoinezanardi/goat-it-api/commit/75e2a8bc40529a84fbf765160bd409a2dfdd7eb3))

### 🔩 Refactor

* **imports:** move app files to dedicated directory ([#16](https://github.com/antoinezanardi/goat-it-api/issues/16)) ([8627619](https://github.com/antoinezanardi/goat-it-api/commit/862761944f10e73356aa3ad4ca07731568147d2d))
* **paths:** update import paths to use aliases ([#15](https://github.com/antoinezanardi/goat-it-api/issues/15)) ([53675aa](https://github.com/antoinezanardi/goat-it-api/commit/53675aa31274aadf2b93157b21fd6879f67064f6))

### 🔁 CI

* **action:** add build verification step and update main entry point ([#13](https://github.com/antoinezanardi/goat-it-api/issues/13)) ([7e40499](https://github.com/antoinezanardi/goat-it-api/commit/7e40499c7c14f7cabed1970dd42c7289e9755ca2))

### 🧹 Chore

* **config:** reorganize configuration files and update paths ([#12](https://github.com/antoinezanardi/goat-it-api/issues/12)) ([96632cd](https://github.com/antoinezanardi/goat-it-api/commit/96632cdca6f450e17019b3bac68f183618c9f1a7))
* **package:** add conventional-changelog-conventionalcommits dependency ([#10](https://github.com/antoinezanardi/goat-it-api/issues/10)) ([cf95e3e](https://github.com/antoinezanardi/goat-it-api/commit/cf95e3e4fb3b93a1685814f10919883ee5efda96))

## 1.0.0 (2025-10-12)

* ci(release): add release creation workflow with CodeQL analysis (#7) ([2739561](https://github.com/antoinezanardi/goat-it-api/commit/2739561)), closes [#7](https://github.com/antoinezanardi/goat-it-api/issues/7)
* chore: add husky and commitlint configuration files (#4) ([3faf5ff](https://github.com/antoinezanardi/goat-it-api/commit/3faf5ff)), closes [#4](https://github.com/antoinezanardi/goat-it-api/issues/4)
* chore: add initial project configuration files ([25e5c84](https://github.com/antoinezanardi/goat-it-api/commit/25e5c84))
* chore(release): add semantic release configuration and workflow (#5) ([a1c6290](https://github.com/antoinezanardi/goat-it-api/commit/a1c6290)), closes [#5](https://github.com/antoinezanardi/goat-it-api/issues/5)
* Initial commit ([5c02a8f](https://github.com/antoinezanardi/goat-it-api/commit/5c02a8f))
* Release v1.0.0 (#6) ([b2ed2df](https://github.com/antoinezanardi/goat-it-api/commit/b2ed2df)), closes [#6](https://github.com/antoinezanardi/goat-it-api/issues/6)
* fix(scripts): improve base branch fetching and error handling (#3) ([effbeed](https://github.com/antoinezanardi/goat-it-api/commit/effbeed)), closes [#3](https://github.com/antoinezanardi/goat-it-api/issues/3)
* feat(scripts): add interactive scripts for branch and PR management (#2) ([9cf9e97](https://github.com/antoinezanardi/goat-it-api/commit/9cf9e97)), closes [#2](https://github.com/antoinezanardi/goat-it-api/issues/2)
