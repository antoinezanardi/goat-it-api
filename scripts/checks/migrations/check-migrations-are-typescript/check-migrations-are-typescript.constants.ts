const MIGRATION_ROOTS = ["migrations", "scripts/ci/migrations"] as const;
const FORBIDDEN_EXTENSIONS = [".js", ".mjs", ".cjs"] as const;

export { MIGRATION_ROOTS, FORBIDDEN_EXTENSIONS };