import { fileURLToPath } from "node:url";

const MAX_SBOM_BUFFER = 67_108_864;
const ALLOWLIST_PATH = fileURLToPath(new URL("../../../../configs/licenses/allowed-licenses.json", import.meta.url));
const PACKAGE_JSON_PATH = fileURLToPath(new URL("../../../../package.json", import.meta.url));

export { MAX_SBOM_BUFFER, ALLOWLIST_PATH, PACKAGE_JSON_PATH };