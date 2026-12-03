# ♑ @goat-it/schemas

Shared TypeScript types, Zod schemas and constants used across the Goat It projects.

This package is a small, framework-agnostic collection of DTO shapes, value-object constants, Zod validators and testing faketories. It is published as an ESM package with bundled declarations.

## 🌟 Quick facts

- Package: `@goat-it/schemas`
- Runtime dependencies: none.
- Required peer: `zod` 4.
- Optional peer: `@faker-js/faker` 10, needed only by the `./testing/*` entrypoints.
- Module format: ESM only.
- Node.js: `^20.19.0 || ^22.13.0 || >=24.0.0`.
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
| `@goat-it/schemas/question` | Question DTO shapes and types, question constants, sort and filter defaults. |
| `@goat-it/schemas/question-theme` | Question-theme DTO shapes and types, theme status constants, sort defaults. |
| `@goat-it/schemas/shared/locale` | `LOCALES`, locale types, localized-text types and `isValidLocale`. |
| `@goat-it/schemas/shared/error` | API error response shapes and types. |
| `@goat-it/schemas/shared/constants` | Shared validator limits, regexes and sort constants. |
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

Install the stable channel:

```sh
pnpm add @goat-it/schemas
```

Install the develop beta:

```sh
pnpm add @goat-it/schemas@beta
```

## 📏 Size budgets

Every public entrypoint has a `size-limit` brotli budget, measured after `@size-limit/preset-small-lib` rebundles and minifies the entry with rolldown. The packed tarball has packed-byte, unpacked-byte and entry-count budgets with a 2% tolerance. The CI build fails when a budget is exceeded. Deliberate growth requires updating `.size-limit.json` or `size-baseline.json` in the same pull request, with a changeset.

## 🧩 Compatibility

- TypeScript with `moduleResolution: "bundler"` or `"node16"`/`"nodenext"`.
- `zod` 4 (`^4.6.7`).
- `@faker-js/faker` 10 (`^10.6.0`) for `./testing/*` only.
- ESM-only; there is no CommonJS entrypoint.

## 📝 Notes

- The package ships bundled ES modules under `dist/` and `.d.mts` declarations. No test files are published.
- `tsdown` generates the `exports` map from the entry object; the committed `package.json` is checked in CI.
- `publint` and `attw` run at error level on every build.

## ©️ License

MIT — See [LICENSE](LICENSE) for details.
