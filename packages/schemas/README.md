# ♑ @goat-it/schemas

Shared TypeScript types, Zod schemas and constants used across the Goat It projects.

This package is a small, framework-agnostic collection of DTO shapes, value-object constants, Zod validators and testing faketories. It is published as an ESM package with bundled declarations.

## 🌟 Quick facts

- Package: `@goat-it/schemas`
- Runtime dependencies: none.
- Required peer: `zod` (range in `peerDependencies`).
- Optional peer: `@faker-js/faker` for `./testing/*` (see `peerDependenciesMeta`).
- Module format: ESM only.
- Node.js: the range declared by `engines.node` in `package.json`.
- License: MIT.

## 📦 Installation

```sh
pnpm add @goat-it/schemas zod
```

Add faker only when you import the testing faketories:

```sh
pnpm add -D @faker-js/faker
```

## 🔌 Entrypoints

| Subpath | Contents |
|---|---|
| `@goat-it/schemas/question` | Question DTO shapes and types, question constants, sort and filter defaults, and runtime union guards. |
| `@goat-it/schemas/question-theme` | Question-theme DTO shapes and types, theme status constants, sort defaults, and the theme-status runtime guard. |
| `@goat-it/schemas/shared/locale` | `LOCALES`, locale types, localized-text types and `isValidLocale`. |
| `@goat-it/schemas/shared/error` | API error response shapes and types. |
| `@goat-it/schemas/shared/constants` | Shared validator limits, regexes, sort constants and the sort-order runtime guard. |
| `@goat-it/schemas/testing/question` | `createFakeQuestion*` faketories. |
| `@goat-it/schemas/testing/question-theme` | `createFakeQuestionTheme*` faketories. |
| `@goat-it/schemas/testing/shared` | Shared locale and API error faketories. |

The package also exposes `@goat-it/schemas/package.json`.

## 🔧 Usage

```ts
import { QUESTION_DTO } from "@goat-it/schemas/question";
import type { QuestionDto } from "@goat-it/schemas/question";

import { QUESTION_THEME_CREATION_DTO } from "@goat-it/schemas/question-theme";

import { LOCALES } from "@goat-it/schemas/shared/locale";
import { API_RESPONSE_EXCEPTION_DTO } from "@goat-it/schemas/shared/error";
import { SLUG_MIN_LENGTH } from "@goat-it/schemas/shared/constants";
```

Runtime guards narrow untrusted values on the consumer side:

```ts
import { isQuestionStatus } from "@goat-it/schemas/question";
import type { QuestionStatus } from "@goat-it/schemas/question";

const value: unknown = "active";
const status: QuestionStatus | undefined = isQuestionStatus(value) ? value : undefined;
```

Guards accept `unknown`, return a type predicate and match exactly and case-sensitively, so a wrong-case or padded value never narrows.

Testing faketories:

```ts
import { createFakeQuestionDto } from "@goat-it/schemas/testing/question";

const question = createFakeQuestionDto({ status: "active" });
```

## 🚦 Channels and versioning

The package follows the repository release train:

- `latest` is published from `main` and contains stable versions.
- `beta` is published from `develop` and contains `<next>-beta.<run>.<attempt>` prereleases.
- Stable versions are computed from Changesets during release preparation; never edit the `version` field by hand.

The changeset decision flow, publication channels and the tarball gate are documented in [`docs/schemas-package.md`](https://github.com/antoinezanardi/goat-it-api/blob/main/docs/schemas-package.md).

Install the stable channel:

```sh
pnpm add @goat-it/schemas
```

Install the develop beta:

```sh
pnpm add @goat-it/schemas@beta
```

## 📏 Size budgets

Every public entrypoint has a `size-limit` brotli budget, measured after `@size-limit/preset-small-lib` rebundles and minifies the entry with rolldown. The packed tarball has packed-byte, unpacked-byte and entry-count budgets with the tolerance declared in `size-baseline.json`. The CI build fails when a budget is exceeded. Deliberate growth requires updating `.size-limit.json` or `size-baseline.json` in the same pull request, with a changeset. Run both budgets from the repository root with `pnpm run check:schemas-package:size`. `pnpm --filter @goat-it/schemas run size:check` is the entrypoint-only alternative. See [`docs/schemas-package.md`](https://github.com/antoinezanardi/goat-it-api/blob/main/docs/schemas-package.md#size-budgets) for the budget contract.

## 🧩 Compatibility

- TypeScript with `moduleResolution: "bundler"` or `"node16"`/`"nodenext"`.
- Required peer: `zod` (range in `peerDependencies`).
- Optional peer: `@faker-js/faker` for `./testing/*` only (see `peerDependenciesMeta`).
- ESM-only; there is no CommonJS entrypoint.

## 📝 Notes

- The package ships bundled ES modules under `dist/` and `.d.mts` declarations. No test files are published.
- `tsdown` generates the `exports` map from the entry object; the committed `package.json` is checked in CI.
- `publint` and `attw` run at error level on every build.

## ©️ License

MIT — See [LICENSE](LICENSE) for details.
