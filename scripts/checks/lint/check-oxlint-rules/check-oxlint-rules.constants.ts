import path from "node:path";

const BRIDGE_CONFIG_NAME_PREFIX = "oxlint/";
const CONFIG_PATH = path.resolve(import.meta.dirname, "../../../../oxlint.config.jsonc");
const WARN_SEVERITY = 1;
const ERROR_SEVERITY = 2;
const ENABLED_SEVERITIES: Set<unknown> = new Set(["error", "warn", "deny", WARN_SEVERITY, ERROR_SEVERITY]);
const ESLINT_CORE_RULE_PREFIX = "eslint/";
const ESLINT_PLUGIN_PREFIX_ALIASES: Record<string, string> = {
  "@typescript-eslint/": "typescript/",
  "import-x/": "import/",
};
const EXCLUDED_PLUGINS = new Set(["jest", "jsdoc", "jsx_a11y", "nextjs", "react", "react_perf", "vue"]);

export {
  BRIDGE_CONFIG_NAME_PREFIX,
  CONFIG_PATH,
  WARN_SEVERITY,
  ERROR_SEVERITY,
  ENABLED_SEVERITIES,
  ESLINT_CORE_RULE_PREFIX,
  ESLINT_PLUGIN_PREFIX_ALIASES,
  EXCLUDED_PLUGINS,
};