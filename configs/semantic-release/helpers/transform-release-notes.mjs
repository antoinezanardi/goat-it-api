const DEPS_LINE_PATTERN = /^\* \*\*deps(?:\*\*:|:\*\*)\s+/u;
const SECTION_HEADER_PATTERN = /^### .+/u;
const VERSION_HEADER_PATTERN = /^## .+/u;

const CHORE_SECTION_TITLE = "### 🧹 Chore";
const UPGRADED_DEPS_SECTION_TITLE = "### 📦 Upgraded Dependencies";
const TABLE_HEADER = "| Package | Change | Category | Type |";
const TABLE_SEPARATOR = "| :--- | :---: | :---: | :---: |";
const CHANGE_ARROW = "→";
const TYPE_ORDER = ["major", "minor", "patch", "digest", "downgrade", "other"];
const CATEGORY_ORDER = ["runtime", "dev", "peer", "override", "toolchain", "action", "container"];

function isDepsLine(line) {
  return DEPS_LINE_PATTERN.test(line);
}

function isReleaseCommitLine(line, releaseVersion, sectionTitle) {
  return sectionTitle === CHORE_SECTION_TITLE &&
    Boolean(releaseVersion) &&
    line.startsWith(`* **release:** v${releaseVersion}`);
}

function isSectionHeader(line) {
  return SECTION_HEADER_PATTERN.test(line);
}

function isVersionHeader(line) {
  return VERSION_HEADER_PATTERN.test(line);
}

function isNonDepsSectionHeader(line) {
  return isSectionHeader(line) && !isVersionHeader(line);
}

function buildDependencySummary(changes, baseReference) {
  const counts = new Map();

  for (const change of changes) {
    counts.set(change.type, (counts.get(change.type) ?? 0) + 1);
  }
  const parts = TYPE_ORDER.filter(type => counts.has(type)).map(type => `${counts.get(type)} ${type}`);
  const total = changes.length;
  const pluralSuffix = total === 1 ? "" : "s";
  const baseline = baseReference ? ` since ${String(baseReference)}` : "";

  return `**${total} upgrade${pluralSuffix}${baseline}:** ${parts.join(", ")}.`;
}

function compareDependencies(left, right) {
  const categoryDifference = CATEGORY_ORDER.indexOf(left.category) - CATEGORY_ORDER.indexOf(right.category);

  if (categoryDifference !== 0) {
    return categoryDifference;
  }
  if (left.name < right.name) {
    return -1;
  }
  if (left.name > right.name) {
    return 1;
  }
  return 0;
}

function escapeTableCell(value) {
  return String(value).replaceAll("|", String.raw`\|`);
}

function formatDependencyChange(change) {
  return `\`${escapeTableCell(change.oldVersion)}\` ${CHANGE_ARROW} \`${escapeTableCell(change.updatedVersion)}\``;
}

function buildDependencyTable(changes, baseReference) {
  if (changes.length === 0) {
    return "";
  }
  const sortedChanges = [...changes].toSorted(compareDependencies);
  const lines = [
    "",
    UPGRADED_DEPS_SECTION_TITLE,
    "",
    buildDependencySummary(sortedChanges, baseReference),
    "",
    TABLE_HEADER,
    TABLE_SEPARATOR,
  ];

  for (const change of sortedChanges) {
    lines.push(`| \`${escapeTableCell(change.name)}\` | ${formatDependencyChange(change)} | ${change.category} | ${change.type} |`);
  }
  return lines.join("\n");
}

function truncateToIndex(array, targetIndex) {
  while (array.length > 0 && array.length > targetIndex) {
    array.pop();
  }
}

function cleanPreviousEmptySection(filtered, sectionStartIndex, hasContent) {
  if (sectionStartIndex !== -1 && !hasContent) {
    truncateToIndex(filtered, sectionStartIndex);
  }
}

function removeFilteredLinesAndCleanSections(lines, releaseVersion) {
  const filtered = [];
  let hasContent = false;
  let sectionStartIndex = -1;
  let currentSection = "";

  for (const line of lines) {
    if (isNonDepsSectionHeader(line)) {
      cleanPreviousEmptySection(filtered, sectionStartIndex, hasContent);
      sectionStartIndex = filtered.length;
      hasContent = false;
      currentSection = line;
      filtered.push(line);
    } else if (!isDepsLine(line) && !isReleaseCommitLine(line, releaseVersion, currentSection)) {
      if (sectionStartIndex !== -1 && line.startsWith("* ")) {
        hasContent = true;
      }

      filtered.push(line);
    }
  }

  cleanPreviousEmptySection(filtered, sectionStartIndex, hasContent);

  return filtered;
}

const SECOND_TO_LAST_OFFSET = 2;

function hasConsecutiveTrailingBlanks(lines) {
  return lines.length > 1 &&
    lines[lines.length - 1].trim() === "" &&
    lines[lines.length - SECOND_TO_LAST_OFFSET].trim() === "";
}

function normalizeTrailingBlankLines(lines) {
  while (hasConsecutiveTrailingBlanks(lines)) {
    lines.pop();
  }

  if (lines.length > 0 && lines[lines.length - 1].trim() !== "") {
    lines.push("");
  }
  return lines;
}

function transformReleaseNotes(notes, releaseVersion, dependencyReport) {
  if (typeof notes !== "string") {
    return "";
  }

  const lines = notes.split("\n");
  const cleanedLines = removeFilteredLinesAndCleanSections(lines, releaseVersion);
  const normalizedLines = normalizeTrailingBlankLines(cleanedLines);
  const changes = dependencyReport?.changes ?? [];
  const table = buildDependencyTable(changes, dependencyReport?.baseRef);

  if (!table) {
    return normalizedLines.join("\n");
  }
  return `${normalizedLines.join("\n")}${table}\n`;
}

export {
  buildDependencySummary,
  buildDependencyTable,
  isDepsLine,
  removeFilteredLinesAndCleanSections,
  transformReleaseNotes,
};