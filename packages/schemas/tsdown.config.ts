import { defineConfig } from "tsdown";

export default defineConfig({
  entry: {
    "question": "./src/question/index.ts",
    "question-theme": "./src/question-theme/index.ts",
    "shared/locale": "./src/shared/locale/index.ts",
    "shared/error": "./src/shared/error/index.ts",
    "shared/constants": "./src/shared/constants/index.ts",
    "testing/question": "./src/testing/question/index.ts",
    "testing/question-theme": "./src/testing/question-theme/index.ts",
    "testing/shared": "./src/testing/shared/index.ts",
  },
  alias: {
    "@shared": new URL("../../src/shared", import.meta.url).pathname,
    "@question": new URL("../../src/contexts/question", import.meta.url).pathname,
    "@question-theme": new URL("../../src/contexts/question-theme", import.meta.url).pathname,
    "@faketories": new URL("../../tests/shared/utils/faketories", import.meta.url).pathname,
  },
  format: ["esm"],
  platform: "neutral",
  target: "es2021",
  fixedExtension: true,
  dts: true,
  sourcemap: true,
  clean: true,
  outDir: "dist",
  outputOptions: {
    entryFileNames: "[name].mjs",
    chunkFileNames: "[name].mjs",
  },
  deps: {
    onlyBundle: [],
    onlyImport: ["zod", "@faker-js/faker"],
  },
  publint: {
    level: "error",
  },
  attw: {
    enabled: true,
    profile: "esm-only",
    level: "error",
  },
  exports: {
    customExports(generated) {
      return Object.fromEntries(
        Object.entries(generated).map(([key, target]) => {
          if (key === "./package.json" || typeof target !== "string") {
            return [key, target];
          }

          return [key, {
            types: target.replace(/\.mjs$/u, ".d.mts"),
            import: target,
          }];
        }),
      );
    },
  },
  failOnWarn: "ci-only",
  report: {
    summary: true,
  },
});
