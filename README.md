<h1 align="center">
  <strong>Goat It API</strong>
</h1>

<p align="center">
  <img src="https://raw.githubusercontent.com/antoinezanardi/goat-it-api/refs/heads/develop/public/img/logo/logo-512.avif" alt="Goat It API Logo" width="200"/>
</p>

---

![TypeScript](https://img.shields.io/badge/-TypeScript-black?style=for-the-badge&logoColor=white&logo=typescript&color=2F73BF)
![Nest](https://img.shields.io/badge/-NestJs-black?style=for-the-badge&logo=nestjs&color=E0234D)
![Mongoose](https://img.shields.io/badge/-MongoDB-black?style=for-the-badge&logoColor=white&logo=mongodb&color=127237)

[![⚙️ Build Workflow](https://github.com/antoinezanardi/goat-it-api/actions/workflows/build.yml/badge.svg)](https://github.com/antoinezanardi/goat-it-api/actions/workflows/build.yml)
[![⛵️ Deploy To Staging Workflow](https://github.com/antoinezanardi/goat-it-api/actions/workflows/deploy-to-staging.yml/badge.svg)](https://github.com/antoinezanardi/goat-it-api/actions/workflows/deploy-to-staging.yml)
[![🚀 Deploy To Production Workflow](https://github.com/antoinezanardi/goat-it-api/actions/workflows/deploy-to-production.yml/badge.svg)](https://github.com/antoinezanardi/goat-it-api/actions/workflows/deploy-to-production.yml)

[![GitHub release](https://img.shields.io/github/release/antoinezanardi/goat-it-api.svg)](https://GitHub.com/antoinezanardi/goat-it-api/releases/)
[![semantic-release: conventional commits](https://img.shields.io/badge/semantic--release-conventional%20commits-1A7DBD?logo=semantic-release&color=1E7FBF)](https://github.com/semantic-release/semantic-release)
[![GitHub license](https://img.shields.io/github/license/antoinezanardi/goat-it-api.svg)](https://github.com/antoinezanardi/goat-it-api/blob/main/LICENSE)
![Dependencies](https://img.shields.io/badge/-dependencies-black?style=flat-square&logoColor=white&logo=pnpm&color=B76507)[![Known Vulnerabilities](https://snyk.io/test/github/antoinezanardi/goat-it-api/badge.svg?targetFile=package.json&style=flat-square)](https://snyk.io/test/github/antoinezanardi/goat-it-api?targetFile=package.json)

[![Tests count](https://byob.yarr.is/antoinezanardi/goat-it-api/unit-tests-count)](https://byob.yarr.is/antoinezanardi/goat-it-api/tests-count)
[![Mutation testing badge](https://img.shields.io/endpoint?style=flat&url=https%3A%2F%2Fbadge-api.stryker-mutator.io%2Fgithub.com%2Fantoinezanardi%2Fgoat-it-api%2Fmain)](https://dashboard.stryker-mutator.io/reports/github.com/antoinezanardi/goat-it-api/main)
[![Scenarios](https://byob.yarr.is/antoinezanardi/goat-it-api/scenarios)](https://byob.yarr.is/antoinezanardi/goat-it-api/scenarios)

[![Technical Debt](https://sonarcloud.io/api/project_badges/measure?project=antoinezanardi_goat-it-api&metric=sqale_index)](https://sonarcloud.io/summary/new_code?id=antoinezanardi_goat-it-api)
[![Duplicated Lines (%)](https://sonarcloud.io/api/project_badges/measure?project=antoinezanardi_goat-it-api&metric=duplicated_lines_density)](https://sonarcloud.io/summary/new_code?id=antoinezanardi_goat-it-api)
[![Code Smells](https://sonarcloud.io/api/project_badges/measure?project=antoinezanardi_goat-it-api&metric=code_smells)](https://sonarcloud.io/summary/new_code?id=antoinezanardi_goat-it-api)

## 📖 Table of Contents

- [🐐 What is this API ?](#what-is-this-api)
- [🔨 Installation](#installation)
- [🚀 Build](#build)
- [🐳 Docker](#docker)
- [💯 Tests](#tests)
- [☑️ Code analysis and consistency](#code-analysis-and-consistency)
- [📈 Releases & Changelog](#versions)
- [✨ Misc commands](#misc-commands)
- [📚 Documentation](#documentation)
- [©️ License](#license)
- [❤️ Contributors](#contributors)

## <a name="what-is-this-api">🐐 What is this API ?</a>

Goat It API is the headless backend that stores and serves the quiz content — questions and question themes — for the Goat It game.

## <a name="installation">🔨 Installation</a>

To install this project, you will need to have on your machine :

![Node](https://img.shields.io/badge/-Node.js-black?style=for-the-badge&logoColor=white&logo=node.js&color=339933)
![PNPM](https://img.shields.io/badge/-pnpm-black?style=for-the-badge&logoColor=white&logo=pnpm&color=B76507)
![Docker](https://img.shields.io/badge/-Docker-black?style=for-the-badge&logoColor=white&logo=docker&color=004EA2)

👆 _Click on the badges above to go to the corresponding website._

- **Node.js** — the required floor is declared in **[package.json](package.json)** (`engines.node`) and the version used by CI and tooling is pinned in **[configs/node/.node-version](configs/node/.node-version)**.
- **pnpm** — the exact version is declared in **[package.json](package.json)** (`packageManager`).
- **MongoDB** — a reachable instance; a local server on port `27017` is enough, and the optional Docker command below starts one.
- **Docker** — optional for development (the MongoDB command below) and required for the acceptance-test MongoDB and the Docker image builds.

Then, install the dependencies and Husky hooks :

```bash
# Install dependencies and Husky hooks
pnpm install
```

### ⚙️ Environment

```bash
# Create your local environment file
cp env/.env.example env/.env
```

`env/.env` is git-ignored and is loaded when `NODE_ENV` is unset. Replace the three authentication placeholders with your own values:

- `API_KEY_HMAC_SECRET` — at least 32 characters
- `ADMIN_API_KEY` and `GAME_API_KEY` — at least 24 characters each

Start a MongoDB instance and keep `MONGODB_HOST`/`MONGODB_PORT` pointed at it, with `MONGODB_DATABASE` selecting the database. For example:

```bash
# Start a local MongoDB for development (port 27017)
docker run -d --name goat-it-mongodb -p 27017:27017 mongo:9
```

The example file uses `MONGODB_HOST=0.0.0.0`, a bind-style address; if your MongoDB only listens on loopback, set `MONGODB_HOST=127.0.0.1`. Do not point the dev server at the disposable acceptance-test container.

`MONGODB_USERNAME` and `MONGODB_PASSWORD` are optional and both empty by default, so a local unauthenticated MongoDB works without extra setup. To connect to an authenticated MongoDB, set both to the application user created in `MONGODB_DATABASE` with `readWrite`; setting only one aborts startup. Credentials are percent-encoded and the connection authenticates against `MONGODB_DATABASE` (`authSource`).

### ▶️ Run

```bash
# Run the app in dev mode
pnpm run start:dev
```

The API listens on `http://localhost:3000` (`SERVER_PORT`) and serves the Swagger UI at `http://localhost:3000/docs` when `SWAGGER_ENABLED=true` (the example environment enables it).

The dev server compiles with `SWC` and executes the output through the `tsx/esm` loader, so the path aliases and extensionless imports resolve on Node ESM.

## <a name="build">🚀 Build</a>

![SWC](https://img.shields.io/badge/-swc-black?style=for-the-badge&logoColor=white&logo=swc&color=orange)

The API is built using `SWC` to provide faster and more reliable builds, and runs as native ESM (`"type": "module"`). The build also runs `tsc-alias` to resolve the path aliases and append the `.js` extensions ESM requires.

To build the app for production, run the following command :

```bash
# Build the app
pnpm run build

# Run the app in production mode
pnpm run start:prod
```

Production mode reads the process environment only: `env/.env` is not loaded (`ignoreEnvFile`), so export the required variables before `pnpm run start:prod`, including `MONGODB_USERNAME` and `MONGODB_PASSWORD` when the deployment database requires authentication (both set together, authenticated against `MONGODB_DATABASE`).

## <a name="docker">🐳 Docker</a>

![Docker](https://img.shields.io/badge/-Docker-black?style=for-the-badge&logoColor=white&logo=docker&color=004EA2)

This app is Docker ready!

The **[Dockerfile](Dockerfile)** is available at the root of the project. It uses a multi-stage build to optimize the image size and performance.

```bash
# Build the app using Docker on linux/arm64
pnpm run docker:build:linux/arm64

# Build the app using Docker on linux/amd64
pnpm run docker:build:linux/amd64
```

## <a name="tests">💯 Tests</a>

### ✅ Quality gates

Run these five commands in this order before opening a PR. CI runs the same gates, with `lint` in check mode and the CI mutation profile.

```bash
pnpm run lint:fix
pnpm run typecheck
pnpm run test:unit:cov
pnpm run test:mutation
pnpm run test:acceptance
```

The acceptance gate needs the disposable MongoDB: run `pnpm run docker:acceptance-tests:start` before the sequence (see Acceptance tests below).

### 🧪 Unit tests

![Vitest](https://img.shields.io/badge/-Vitest-black?style=for-the-badge&logoColor=white&logo=vitest&color=green)

[![Tests count](https://byob.yarr.is/antoinezanardi/goat-it-api/unit-tests-count)](https://byob.yarr.is/antoinezanardi/goat-it-api/unit-tests-count)

[![Covered Statements](https://byob.yarr.is/antoinezanardi/goat-it-api/unit-tests-covered-statements)](https://byob.yarr.is/antoinezanardi/goat-it-api/unit-tests-covered-statements)
[![Covered Branches](https://byob.yarr.is/antoinezanardi/goat-it-api/unit-tests-covered-branches)](https://byob.yarr.is/antoinezanardi/goat-it-api/unit-tests-covered-branches)

[![Covered Functions](https://byob.yarr.is/antoinezanardi/goat-it-api/unit-tests-covered-functions)](https://byob.yarr.is/antoinezanardi/goat-it-api/unit-tests-covered-functions)
[![Covered Lines](https://byob.yarr.is/antoinezanardi/goat-it-api/unit-tests-covered-lines)](https://byob.yarr.is/antoinezanardi/goat-it-api/unit-tests-covered-lines)

This project uses `Vitest` for unit tests and is covered by `100%` of its code.

All related test files are located in the **[src/](src/)** directory, alongside the code they test, suffixing the file name with `.spec.ts`.

```bash
# Run unit tests
pnpm run test:unit

# Run unit tests in watch mode
pnpm run test:unit:watch

# Run unit tests in coverage mode – used in CI pipelines
pnpm run test:unit:cov
```

### 🥒 Acceptance tests

![Cucumber](https://img.shields.io/badge/-Cucumber-black?style=for-the-badge&logoColor=white&logo=cucumber&color=169652)

[![Scenarios](https://byob.yarr.is/antoinezanardi/goat-it-api/scenarios)](https://byob.yarr.is/antoinezanardi/goat-it-api/scenarios)

This project uses `Cucumber` for acceptance tests.

All related files scenarios and features are located in the **[tests/acceptance](tests/acceptance)** directory.

The suite needs the disposable MongoDB container:

```bash
# Start the acceptance-test MongoDB
pnpm run docker:acceptance-tests:start

# Run acceptance tests
pnpm run test:acceptance
```

`pnpm run docker:acceptance-tests:stop` stops the container and keeps its volume; `pnpm run docker:acceptance-tests:reset` discards the volume and starts a fresh MongoDB.

### 👽 Mutant testing

![Stryker](https://img.shields.io/badge/-Stryker-black?style=for-the-badge&logoColor=white&logo=stryker&color=7F1B10)

[![Mutation testing badge](https://img.shields.io/endpoint?style=flat&url=https%3A%2F%2Fbadge-api.stryker-mutator.io%2Fgithub.com%2Fantoinezanardi%2Fgoat-it-api%2Fmain)](https://dashboard.stryker-mutator.io/reports/github.com/antoinezanardi/goat-it-api/main)

This project uses `Stryker` for mutation testing with `100%` coverage (mutation score).

```bash
# Run mutation tests
pnpm run test:mutation

# Run mutation tests without incremental file (can be longer)
pnpm run test:mutation:force
```

## <a name="code-analysis-and-consistency">☑️ Code analysis and consistency</a>

### 🔍 Code linting & formatting

![Oxlint](https://img.shields.io/badge/-Oxlint-black?style=for-the-badge&logoColor=white&logo=oxc&color=EF4444)
![ESLint](https://img.shields.io/badge/-ESLint-black?style=for-the-badge&logoColor=white&logo=eslint&color=341BAB)

This project uses `Oxlint` and `ESLint` for code linting and formatting with over `500` rules activated.

```bash
# Run code linting with both Oxlint and ESLint
pnpm run lint

# Run code linting with Oxlint only
pnpm run lint:oxlint

# Run code linting with ESLint only
pnpm run lint:eslint

# Run code linting with Oxlint and ESLint and fix issues
pnpm run lint:fix

# Inspect ESLint configuration
pnpm run lint:eslint:inspect-config
```

### 🥇 Project quality scanner

Multiple tools are set up to maintain the best code quality and to prevent vulnerabilities :

![CodeQL](https://img.shields.io/badge/-CodeQL-black?style=for-the-badge&logoColor=white&logo=github&color=2781FE)

You can check the **[CodeQL analysis report here](https://github.com/antoinezanardi/goat-it-api/security/code-scanning)**.

![SonarCloud](https://img.shields.io/badge/-SonarCloud-black?style=for-the-badge&logoColor=white&logo=sonarcloud&color=F37A3A)

SonarCloud summary is available **[detailed metrics](https://sonarcloud.io/summary/new_code?id=antoinezanardi_goat-it-api)**.

[![Coverage](https://sonarcloud.io/api/project_badges/measure?project=antoinezanardi_goat-it-api&metric=coverage)](https://sonarcloud.io/summary/new_code?id=antoinezanardi_goat-it-api)
[![Duplicated Lines (%)](https://sonarcloud.io/api/project_badges/measure?project=antoinezanardi_goat-it-api&metric=duplicated_lines_density)](https://sonarcloud.io/summary/new_code?id=antoinezanardi_goat-it-api)
[![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=antoinezanardi_goat-it-api&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=antoinezanardi_goat-it-api)

[![Technical Debt](https://sonarcloud.io/api/project_badges/measure?project=antoinezanardi_goat-it-api&metric=sqale_index)](https://sonarcloud.io/summary/new_code?id=antoinezanardi_goat-it-api)
[![Vulnerabilities](https://sonarcloud.io/api/project_badges/measure?project=antoinezanardi_goat-it-api&metric=vulnerabilities)](https://sonarcloud.io/summary/new_code?id=antoinezanardi_goat-it-api)
[![Code Smells](https://sonarcloud.io/api/project_badges/measure?project=antoinezanardi_goat-it-api&metric=code_smells)](https://sonarcloud.io/summary/new_code?id=antoinezanardi_goat-it-api)

[![Reliability Rating](https://sonarcloud.io/api/project_badges/measure?project=antoinezanardi_goat-it-api&metric=reliability_rating)](https://sonarcloud.io/summary/new_code?id=antoinezanardi_goat-it-api)
[![Security Rating](https://sonarcloud.io/api/project_badges/measure?project=antoinezanardi_goat-it-api&metric=security_rating)](https://sonarcloud.io/summary/new_code?id=antoinezanardi_goat-it-api)
[![Bugs](https://sonarcloud.io/api/project_badges/measure?project=antoinezanardi_goat-it-api&metric=bugs)](https://sonarcloud.io/summary/new_code?id=antoinezanardi_goat-it-api)

## <a name="versions">📈 Releases & Changelog</a>

Releases on the **main** branch are generated and published automatically by :

![Semantic Release](https://img.shields.io/badge/-Semantic%20Release-black?style=for-the-badge&logoColor=white&logo=semantic-release&color=000000)

It uses the **[conventional commit](https://www.conventionalcommits.org/en/v1.0.0/)** strategy.

Each change when a new release comes up is listed in the **[Changelog](CHANGELOG.md)**.

Also, you can keep up with changes by watching releases via the **Watch GitHub button** at the top of this page.

### 🏷️ <a href="https://github.com/antoinezanardi/goat-it-api/releases" target="_blank">All releases for this project are available here</a>.

## <a name="misc-commands">✨ Misc commands</a>

### 🔀 Create a git branch with a conventional name

```shell
pnpm run script:create-branch
```

### ⤴️ Create pull request against the `develop` branch from current branch

```shell
pnpm run script:create-pull-request
```

### 🧹 Clean PR description from numbered diffhunk links

```shell
pnpm run script:clean-pr-description <pr-number>
```

This script removes numbered diffhunk links (e.g., `[[1]](diffhunk://...)`) from a PR description. These links are automatically generated by GitHub Copilot but can clutter the summary. A GitHub Actions workflow automatically runs this script when PRs targeting `develop` are opened or edited.

## <a name="documentation">📚 Documentation</a>

- **[Architecture and file-placement conventions](docs/architecture.md)** — where every file belongs, how it is named and what may depend on it.
- **[JSDoc guide](docs/jsdoc.md)** — JSDoc scope, concise-TSDoc style, examples and enforcement.
- **[API contract](docs/api-contract.md)** — HTTP surface, DTO and error conventions, Swagger and the published schemas package.
- **[Schemas package](docs/schemas-package.md)** — `@goat-it/schemas` entrypoints, compatibility, changeset decisions, channels and size budgets.
- **[Data model](docs/data-model.md)** — MongoDB collections, fields, indexes, references, topology and migrations.
- **[Migrations](docs/migrations.md)** — versioned MongoDB migrations, the release path and backup/rollback.
- **[Domain logic](docs/domain-logic.md)** — question and question-theme domain rules, invariants and error contracts.
- **[Performance](docs/performance.md)** — indexing, query patterns, measured capacity, pagination and payload bounds.
- **[Internationalization](docs/i18n.md)** — `Accept-Language` pipeline, locales, fallback and translation completeness.
- **[Security](docs/security.md)** — authentication, validation, CORS, secrets, disclosure policy and known limitations.
- **[Security policy](SECURITY.md)** — supported versions, private vulnerability reporting and the response target.
- **[Dependencies](docs/dependencies.md)** — scoped overrides, duplicate-major inventory and dependency-audit policy.
- **[Privacy](docs/privacy.md)** — data inventory, logging and telemetry PII policy, external processors, retention and legal posture.
- **[Operations](docs/operations.md)** — health/readiness contract, SLOs and error budget, deployment runtime, rollback, failure modes and uptime monitoring.
- **[CI/CD, branching and release workflow](docs/ci-cd.md)** — branches, commits, hooks, pull requests, CI, environments and deployment.
- **[Release procedure](docs/release.md)** — step-by-step maintainer checklist for publishing a version.
- **[Package scripts](docs/scripts.md)** — every `pnpm run` script, grouped by purpose, with internal hook/CI-only entries marked.
- **[Bruno collection](docs/bruno.md)** — API collection setup and usage.
- **[Unit tests](docs/unit-tests.md)** — Vitest conventions per file type.
- **[Acceptance tests](docs/acceptance-tests.md)** — Cucumber, fixtures, payloads and steps.
- **[Faketories](docs/faketories.md)** — shared test-data factories.
- **[Mocks](docs/mocks.md)** — typed unit-test mock factories.

The `tests/**/README.md` files are short pointers to these guides.

## <a name="license">©️ License</a>

[![GitHub license](https://img.shields.io/github/license/antoinezanardi/goat-it-api.svg)](https://github.com/antoinezanardi/goat-it-api/blob/main/LICENSE)

This project is licensed under the **[MIT License](./LICENSE)**.

## <a name="contributors">❤️ Contributors</a>

There is no contributor yet. Want to be the first?

Don't hesitate to browse the **[issues](https://github.com/antoinezanardi/goat-it-api/issues)** and **[pull requests](https://github.com/antoinezanardi/goat-it-api/pulls)** to see what's coming up next.

If you want to contribute to this project, please read the **[CONTRIBUTING.md](.github/CONTRIBUTING.md)** file for guidelines and our **[Code of Conduct](CODE_OF_CONDUCT.md)**.
