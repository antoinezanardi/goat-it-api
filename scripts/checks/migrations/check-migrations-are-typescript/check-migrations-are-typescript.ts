/**
 * Description: Fails when a JavaScript migration file exists under the migration roots.
 *
 * Usage: `pnpm run check:migrations:typescript`
 */
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";

import { FORBIDDEN_EXTENSIONS, MIGRATION_ROOTS } from "./check-migrations-are-typescript.constants";

function collectFiles(directory: string): string[] {
  if (!existsSync(directory)) {
    return [];
  }
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry): string[] => {
    const filePath = path.join(directory, entry.name);

    return entry.isDirectory() ? collectFiles(filePath) : [filePath];
  });
}

function collectViolations(): string[] {
  return MIGRATION_ROOTS
    .flatMap((root): string[] => collectFiles(root))
    .filter((file): boolean => FORBIDDEN_EXTENSIONS.some((extension): boolean => file.endsWith(extension)));
}

function main(): void {
  const violations = collectViolations();

  if (violations.length === 0) {
    console.log("All migration files are TypeScript.");

    return;
  }

  console.error("Migration files must be TypeScript (.ts):");
  for (const file of violations) {
    console.error(` - ${file}`);
  }
  process.exitCode = 1;
}

main();