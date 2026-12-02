import { execFile } from "node:child_process";
import { promisify } from "node:util";

import { parse as parseYaml } from "yaml";

const execFileAsync = promisify(execFile);

const ROOT_MANIFEST_PATH = "package.json";
const SCHEMAS_MANIFEST_PATH = "packages/schemas/package.json";
const WORKSPACE_MANIFEST_PATH = "pnpm-workspace.yaml";
const DOCKERFILE_PATH = "Dockerfile";
const DOCKER_COMPOSE_ROOT = "docker";
const ACTION_ROOTS = [".github/workflows", ".github/actions"];
const NODE_VERSION_PATHS = ["configs/node/.node-version", ".nvmrc"];
const NODE_IMAGE_NAME = "node";
const PNPM_PREFIX = "pnpm@";
const DIGEST_PREFIX = "sha256:";
const SHORT_HASH_LENGTH = 7;
const ACTION_PATH_SEGMENT_COUNT = 2;
const ACTION_REFERENCE_PART_COUNT = 2;
const DOCKER_IMAGE_PART_COUNT = 2;
const APK_TOKEN_PART_COUNT = 2;
const MANIFEST_VERSION_PART_COUNT = 3;
const ACTION_DIGEST_PATTERN = /^[0-9a-f]{40}$/u;
const VERSION_TAG_PATTERN = /^v?\d+(?:\.\d+)*$/u;
const RANGE_PREFIX_PATTERN = /^[\^~><=v\s]+/u;
const VERSION_NUMBER_PATTERN = /(?<major>\d+)(?:\.(?<minor>\d+))?(?:\.(?<patch>\d+))?/u;
const VERSION_SPEC_PATTERN = /^(?<version>\d+(?:\.\d+){0,2})(?<suffix>[-+][0-9A-Za-z.-]+)?/u;
const DEPENDENCY_SECTIONS = [
  { section: "dependencies", category: "runtime", rank: 0 },
  { section: "optionalDependencies", category: "runtime", rank: 1 },
  { section: "devDependencies", category: "dev", rank: 2 },
  { section: "peerDependencies", category: "peer", rank: 3 },
];
const MANIFEST_SOURCES = [
  { path: ROOT_MANIFEST_PATH, rankOffset: 0 },
  { path: SCHEMAS_MANIFEST_PATH, rankOffset: DEPENDENCY_SECTIONS.length },
];
const NODE_ENGINE_RANK = NODE_VERSION_PATHS.length;
const NODE_DOCKER_RANK = NODE_ENGINE_RANK + 1;
const PNPM_ROOT_RANK = 0;
const PNPM_SCHEMAS_RANK = 1;
const ACTION_RANK = 0;
const OVERRIDE_RANK = 0;
const DOCKERFILE_CONTAINER_RANK = 0;
const COMPOSE_CONTAINER_RANK = 1;
const ACTION_USE_PATTERN = /^\s*(?:-\s*)?uses:\s*(?<uses>\S+)(?:\s+#\s*(?<versionComment>\S+))?\s*$/u;
const DOCKER_FROM_PATTERN = /^FROM\s+(?:--\S+\s+)*(?<image>\S+)/u;
const APK_ADD_PATTERN = /\bapk\s+add\b(?<packages>.*)$/u;
const COMPOSE_IMAGE_PATTERN = /^\s*image:\s*(?<image>\S+)\s*$/u;
const QUOTED_SCALAR_PATTERN = /^(?<quote>["'])(?<quotedValue>.*)\k<quote>$/u;
const MISSING_GIT_PATH_PATTERNS = [
  /does not exist in/u,
  /exists on disk, but not in/u,
];

function isRecord(value) {
  return typeof value === "object" && Boolean(value) && !Array.isArray(value);
}

function isMissingGitPathError(error) {
  const stderr = error?.stderr;

  return typeof stderr === "string" && MISSING_GIT_PATH_PATTERNS.some(pattern => pattern.test(stderr));
}

function unquoteScalar(value) {
  if (typeof value !== "string") {
    return "";
  }
  const match = value.match(QUOTED_SCALAR_PATTERN);

  return match ? match.groups.quotedValue : value;
}

async function readGitFile(reference, path, cwd) {
  try {
    const { stdout } = await execFileAsync("git", ["show", `${reference}:${path}`], { cwd, encoding: "utf8" });

    return stdout;
  } catch(error) {
    if (isMissingGitPathError(error)) {
      return "";
    }
    throw error;
  }
}

async function listGitFiles(reference, roots, cwd) {
  const { stdout } = await execFileAsync("git", ["ls-tree", "-r", "--name-only", reference, "--", ...roots], { cwd, encoding: "utf8" });

  return stdout.split("\n").filter(Boolean);
}

function addOccurrence(snapshot, occurrence) {
  const occurrences = snapshot.get(occurrence.key) ?? [];

  occurrences.push(occurrence);
  snapshot.set(occurrence.key, occurrences);
}

function extractActionTag(reference, versionComment) {
  if (VERSION_TAG_PATTERN.test(reference)) {
    return reference;
  }
  if (versionComment && VERSION_TAG_PATTERN.test(versionComment)) {
    return versionComment;
  }
  return "";
}

function createToolchainOccurrence(key, name, rank, source, version) {
  return { key: `toolchain:${key}`, name, category: "toolchain", rank, source, kind: "package", version };
}

function createActionOccurrence(name, source, reference, versionComment) {
  const tag = extractActionTag(reference, versionComment);
  const occurrence = { key: `action:${name}`, name, category: "action", rank: ACTION_RANK, source, kind: "action", ref: reference };

  if (tag) {
    occurrence.tag = tag;
  }
  return occurrence;
}

function createContainerOccurrence(key, name, category, rank, source, tag, digest) {
  const occurrence = { key, name, category, rank, source, kind: "container" };

  if (tag) {
    occurrence.tag = tag;
  }
  if (digest) {
    occurrence.digest = digest;
  }
  return occurrence;
}

function normalizePackageVersion(version) {
  const match = String(version).trim().replace(RANGE_PREFIX_PATTERN, "").match(VERSION_SPEC_PATTERN);

  if (!match) {
    return;
  }
  const [major, minor = "0", patch = "0"] = match.groups.version.split(".", MANIFEST_VERSION_PART_COUNT);
  const suffix = match.groups.suffix ?? "";

  return `${Number(major)}.${Number(minor)}.${Number(patch)}${suffix}`;
}

function parseVersionNumbers(version) {
  const match = String(version).match(VERSION_NUMBER_PATTERN);

  if (!match) {
    return;
  }
  return {
    major: Number(match.groups.major),
    minor: Number(match.groups.minor ?? 0),
    patch: Number(match.groups.patch ?? 0),
  };
}

function compareVersionNumbers(left, right) {
  return left.major - right.major || left.minor - right.minor || left.patch - right.patch;
}

function getUpdateType(oldVersion, updatedVersion) {
  const oldNumbers = parseVersionNumbers(oldVersion);
  const updatedNumbers = parseVersionNumbers(updatedVersion);

  if (!oldNumbers || !updatedNumbers) {
    return "other";
  }
  if (compareVersionNumbers(updatedNumbers, oldNumbers) < 0) {
    return "downgrade";
  }
  if (oldNumbers.major !== updatedNumbers.major) {
    return "major";
  }
  if (oldNumbers.minor !== updatedNumbers.minor) {
    return "minor";
  }
  return "patch";
}

function shortHash(value) {
  const normalized = value.startsWith(DIGEST_PREFIX) ? value.slice(DIGEST_PREFIX.length) : value;

  return normalized.slice(0, SHORT_HASH_LENGTH);
}

function isActionDigest(reference) {
  return ACTION_DIGEST_PATTERN.test(reference);
}

function getActionName(actionPath) {
  if (actionPath.startsWith("./")) {
    return;
  }
  const segments = actionPath.split("/");

  if (segments.length < ACTION_PATH_SEGMENT_COUNT) {
    return;
  }
  return `${segments[0]}/${segments[1]}`.toLowerCase();
}

function parseDockerImage(image) {
  if (image.startsWith("$")) {
    return;
  }
  const [nameAndTag, digest] = image.split("@", DOCKER_IMAGE_PART_COUNT);
  const tagSeparatorIndex = nameAndTag.lastIndexOf(":");
  const lastSlashIndex = nameAndTag.lastIndexOf("/");
  const hasTag = tagSeparatorIndex > lastSlashIndex;
  const name = hasTag ? nameAndTag.slice(0, tagSeparatorIndex) : nameAndTag;

  if (!name) {
    return;
  }
  const parsedImage = { name };

  if (hasTag) {
    parsedImage.tag = nameAndTag.slice(tagSeparatorIndex + 1);
  }
  if (digest) {
    parsedImage.digest = digest;
  }
  return parsedImage;
}

function parseManifest(content) {
  try {
    return JSON.parse(content);
  } catch {
    return {};
  }
}

function parseWorkspaceManifest(content) {
  try {
    return parseYaml(content);
  } catch {
    return {};
  }
}

function getWorkspaceOverrides(workspace) {
  const overrides = isRecord(workspace?.overrides) ? workspace.overrides : {};
  const groupedRules = isRecord(overrides.rules) ? overrides.rules : {};

  return { ...overrides, ...groupedRules };
}

function isYamlPath(path) {
  return path.endsWith(".yml") || path.endsWith(".yaml");
}

function isComposePath(path) {
  return path.includes("docker-compose") && isYamlPath(path);
}

function addManifestDependencies(snapshot, manifest, source) {
  for (const section of DEPENDENCY_SECTIONS) {
    const dependencies = manifest[section.section];

    if (isRecord(dependencies)) {
      const entries = Object.entries(dependencies).filter(([, version]) => typeof version === "string");

      for (const [name, version] of entries) {
        addOccurrence(snapshot, {
          key: `package:${name}`,
          name,
          category: section.category,
          rank: source.rankOffset + section.rank,
          source: `${source.path}#${section.section}`,
          kind: "package",
          version,
        });
      }
    }
  }
}

function addManifestToolchain(snapshot, manifest, source) {
  const nodeVersion = manifest.engines?.node;

  if (typeof nodeVersion === "string") {
    addOccurrence(snapshot, createToolchainOccurrence("node", "node.js", NODE_ENGINE_RANK, `${source.path}#engines.node`, nodeVersion));
  }
  const packageManager = manifest.packageManager;

  if (typeof packageManager !== "string" || !packageManager.startsWith(PNPM_PREFIX)) {
    return;
  }
  const rank = source.path === ROOT_MANIFEST_PATH ? PNPM_ROOT_RANK : PNPM_SCHEMAS_RANK;
  const version = packageManager.slice(PNPM_PREFIX.length);

  addOccurrence(snapshot, createToolchainOccurrence("pnpm", "pnpm", rank, `${source.path}#packageManager`, version));
}

async function collectPackageManifestOccurrences(snapshot, reference, cwd) {
  const entries = await Promise.all(MANIFEST_SOURCES.map(async source => ({ source, content: await readGitFile(reference, source.path, cwd) })));

  for (const { source, content } of entries) {
    if (content) {
      const manifest = parseManifest(content);

      if (manifest) {
        addManifestDependencies(snapshot, manifest, source);
        addManifestToolchain(snapshot, manifest, source);
      }
    }
  }
}

async function collectWorkspaceOverrides(snapshot, reference, cwd) {
  const content = await readGitFile(reference, WORKSPACE_MANIFEST_PATH, cwd);

  if (!content) {
    return;
  }
  const workspace = parseWorkspaceManifest(content);
  const overrides = getWorkspaceOverrides(workspace);
  const entries = Object.entries(overrides).filter(([, version]) => typeof version === "string");

  for (const [name, version] of entries) {
    addOccurrence(snapshot, {
      key: `override:${name}`,
      name,
      category: "override",
      rank: OVERRIDE_RANK,
      source: WORKSPACE_MANIFEST_PATH,
      kind: "package",
      version,
    });
  }
}

async function collectNodeVersionOccurrences(snapshot, reference, cwd) {
  const entries = await Promise.all(NODE_VERSION_PATHS.map(async(path, rank) => {
    const content = await readGitFile(reference, path, cwd);

    return { rank, path, version: content?.trim() };
  }));

  for (const { rank, path, version } of entries) {
    if (version) {
      addOccurrence(snapshot, createToolchainOccurrence("node", "node.js", rank, path, version));
    }
  }
}

function collectActionLines(snapshot, content, source) {
  for (const line of content.split("\n")) {
    const match = line.match(ACTION_USE_PATTERN);

    if (match) {
      const uses = unquoteScalar(match.groups.uses);
      const [actionPath, reference] = uses.split("@", ACTION_REFERENCE_PART_COUNT);
      const name = getActionName(actionPath);

      if (name && reference) {
        addOccurrence(snapshot, createActionOccurrence(name, source, reference, unquoteScalar(match.groups.versionComment)));
      }
    }
  }
}

async function collectActionOccurrences(snapshot, reference, cwd) {
  const paths = await listGitFiles(reference, ACTION_ROOTS, cwd);
  const yamlPaths = paths.filter(isYamlPath);
  const entries = await Promise.all(yamlPaths.map(async path => ({ path, content: await readGitFile(reference, path, cwd) })));

  for (const { path, content } of entries) {
    if (content) {
      collectActionLines(snapshot, content, path);
    }
  }
}

function addImageOccurrence(snapshot, rawImage, source, rank) {
  const image = parseDockerImage(rawImage);

  if (!(image && (image.tag || image.digest))) {
    return;
  }

  if (image.name === NODE_IMAGE_NAME) {
    addOccurrence(snapshot, createContainerOccurrence("toolchain:node", "node.js", "toolchain", NODE_DOCKER_RANK, `${source}#node`, image.tag, image.digest));

    return;
  }
  addOccurrence(snapshot, createContainerOccurrence(`container:${image.name}`, image.name, "container", rank, source, image.tag, image.digest));
}

function collectDockerFromLine(snapshot, line) {
  const match = line.match(DOCKER_FROM_PATTERN);

  if (match) {
    addImageOccurrence(snapshot, match.groups.image, DOCKERFILE_PATH, DOCKERFILE_CONTAINER_RANK);
  }
}

function collectDockerApkLine(snapshot, line) {
  const match = line.match(APK_ADD_PATTERN);

  if (match) {
    for (const token of match.groups.packages.split(/\s+/u)) {
      const [name, version] = token.split("=", APK_TOKEN_PART_COUNT);

      if (name && version) {
        addOccurrence(snapshot, createContainerOccurrence(`container:${name}`, name, "container", DOCKERFILE_CONTAINER_RANK, `${DOCKERFILE_PATH}#apk`, version));
      }
    }
  }
}

async function collectDockerfileOccurrences(snapshot, reference, cwd) {
  const content = await readGitFile(reference, DOCKERFILE_PATH, cwd);

  if (content) {
    for (const line of content.split("\n")) {
      collectDockerFromLine(snapshot, line);
      collectDockerApkLine(snapshot, line);
    }
  }
}

function collectComposeImageLines(snapshot, content, source) {
  for (const line of content.split("\n")) {
    const match = line.match(COMPOSE_IMAGE_PATTERN);

    if (match) {
      addImageOccurrence(snapshot, match.groups.image, source, COMPOSE_CONTAINER_RANK);
    }
  }
}

async function collectComposeOccurrences(snapshot, reference, cwd) {
  const paths = await listGitFiles(reference, [DOCKER_COMPOSE_ROOT], cwd);
  const composePaths = paths.filter(isComposePath);
  const entries = await Promise.all(composePaths.map(async path => ({ path, content: await readGitFile(reference, path, cwd) })));

  for (const { path, content } of entries) {
    if (content) {
      collectComposeImageLines(snapshot, content, path);
    }
  }
}

async function collectContainerOccurrences(snapshot, reference, cwd) {
  await collectDockerfileOccurrences(snapshot, reference, cwd);
  await collectComposeOccurrences(snapshot, reference, cwd);
}

async function collectSnapshot(reference, cwd) {
  const snapshot = new Map();

  await collectPackageManifestOccurrences(snapshot, reference, cwd);
  await collectWorkspaceOverrides(snapshot, reference, cwd);
  await collectNodeVersionOccurrences(snapshot, reference, cwd);
  await collectActionOccurrences(snapshot, reference, cwd);
  await collectContainerOccurrences(snapshot, reference, cwd);

  return snapshot;
}

function comparePackageOccurrences(base, head) {
  const oldVersion = normalizePackageVersion(base.version);
  const updatedVersion = normalizePackageVersion(head.version);

  if (!oldVersion || !updatedVersion || oldVersion === updatedVersion) {
    return;
  }
  return { oldVersion: base.version, updatedVersion: head.version, type: getUpdateType(oldVersion, updatedVersion) };
}

function compareActionDigests(base, head) {
  if (base.ref === head.ref) {
    return;
  }
  return { oldVersion: shortHash(base.ref), updatedVersion: shortHash(head.ref), type: "digest" };
}

function compareActionTags(base, head) {
  if (base.tag === head.tag) {
    if (isActionDigest(base.ref) && isActionDigest(head.ref)) {
      return compareActionDigests(base, head);
    }
    return;
  }
  return { oldVersion: base.tag, updatedVersion: head.tag, type: getUpdateType(base.tag, head.tag) };
}

function compareActionOccurrences(base, head) {
  if (base.tag && head.tag) {
    return compareActionTags(base, head);
  }
  if (isActionDigest(base.ref) && isActionDigest(head.ref)) {
    return compareActionDigests(base, head);
  }
  return false;
}

function compareContainerDigests(base, head) {
  if (!base.digest || !head.digest || base.digest === head.digest) {
    return;
  }
  return { oldVersion: shortHash(base.digest), updatedVersion: shortHash(head.digest), type: "digest" };
}

function compareContainerOccurrences(base, head) {
  if (base.tag && head.tag && base.tag !== head.tag) {
    return { oldVersion: base.tag, updatedVersion: head.tag, type: getUpdateType(base.tag, head.tag) };
  }
  return compareContainerDigests(base, head);
}

function compareOccurrences(base, head) {
  if (base.kind === "action") {
    return compareActionOccurrences(base, head);
  }
  if (base.kind === "container") {
    return compareContainerOccurrences(base, head);
  }
  return comparePackageOccurrences(base, head);
}

function groupOccurrencesBySource(occurrences) {
  const groups = Map.groupBy(occurrences, occurrence => occurrence.source);

  return groups;
}

function removeUnchangedOccurrences(baseGroup, headGroup) {
  const unmatchedBase = [];

  for (const base of baseGroup) {
    const unchangedIndex = headGroup.findIndex(head => !compareOccurrences(base, head));

    if (unchangedIndex === -1) {
      unmatchedBase.push(base);
    } else {
      headGroup.splice(unchangedIndex, 1);
    }
  }
  return unmatchedBase;
}

function collectChangedOccurrences(baseGroup, headGroup) {
  const unmatchedBase = removeUnchangedOccurrences(baseGroup, headGroup);
  const changedOccurrences = [];

  for (const [index, base] of unmatchedBase.entries()) {
    const head = headGroup[index];

    if (!head) {
      break;
    }
    const comparison = compareOccurrences(base, head);

    if (comparison) {
      changedOccurrences.push({ base, comparison });
    }
  }
  return changedOccurrences;
}

function findChangedOccurrence(baseOccurrences, headOccurrences) {
  const headGroups = groupOccurrencesBySource(headOccurrences);
  const candidates = [];

  for (const [source, baseGroup] of groupOccurrencesBySource(baseOccurrences)) {
    const headGroup = headGroups.get(source);

    if (headGroup) {
      candidates.push(...collectChangedOccurrences(baseGroup, headGroup));
    }
  }
  candidates.sort((left, right) => left.base.rank - right.base.rank);

  return candidates[0];
}

function buildChange(candidate) {
  return {
    name: candidate.base.name,
    category: candidate.base.category,
    type: candidate.comparison.type,
    oldVersion: candidate.comparison.oldVersion,
    updatedVersion: candidate.comparison.updatedVersion,
  };
}

async function collectDependencyChanges({ baseRef, headRef: headReference = "HEAD", cwd = process.cwd() }) {
  if (!baseRef) {
    return [];
  }
  const baseSnapshot = await collectSnapshot(baseRef, cwd);

  if (baseSnapshot.size === 0) {
    throw new Error(`No dependency declarations were found at ${baseRef}.`);
  }
  const headSnapshot = await collectSnapshot(headReference, cwd);
  const changes = [];

  for (const [key, baseOccurrences] of baseSnapshot) {
    const headOccurrences = headSnapshot.get(key);

    if (headOccurrences) {
      const candidate = findChangedOccurrence(baseOccurrences, headOccurrences);

      if (candidate) {
        changes.push(buildChange(candidate));
      }
    }
  }
  return changes;
}

export { collectDependencyChanges };