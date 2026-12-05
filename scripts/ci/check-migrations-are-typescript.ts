import { existsSync, readdirSync } from "node:fs";
import path from "node:path";

const MIGRATION_ROOTS = ["migrations", "scripts/ci/migrations"] as const;
const FORBIDDEN_EXTENSIONS = [".js", ".mjs", ".cjs"] as const;

function collectFiles(directory: string): string[] {
  if (!existsSync(directory)) {
    return [];
  }
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry): string[] => {
    const filePath = path.join(directory, entry.name);

    return entry.isDirectory() ? collectFiles(filePath) : [filePath];
  });
}

const violations = MIGRATION_ROOTS
  .flatMap((root): string[] => collectFiles(root))
  .filter((file): boolean => FORBIDDEN_EXTENSIONS.some((extension): boolean => file.endsWith(extension)));

if (violations.length > 0) {
  console.error("Migration files must be TypeScript (.ts):");
  for (const file of violations) {
    console.error(` - ${file}`);
  }
  process.exitCode = 1;
} else {
  console.log("All migration files are TypeScript.");
}