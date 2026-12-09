import { writeFile } from "node:fs/promises";

import { collectDependencyChanges } from "../helpers/collect-dependency-changes.mjs";
import { deduplicateReleaseCommits } from "../helpers/deduplicate-release-commits.mjs";
import { transformReleaseNotes } from "../helpers/transform-release-notes.mjs";

const RELEASE_NOTES_OUTPUT_PATH = "RELEASE.md";

const wrappedPluginPromise = import("@semantic-release/release-notes-generator");

function loadBasePlugin() {
  return wrappedPluginPromise;
}

async function collectDependencyReport(context) {
  const baseReference = context.lastRelease?.gitTag;

  try {
    return {
      baseRef: baseReference,
      changes: await collectDependencyChanges({ baseRef: baseReference, cwd: context.cwd }),
    };
  } catch(error) {
    context.logger?.warn?.(`Could not collect the dependency changes: ${String(error)}`);

    return { changes: [] };
  }
}

async function generateNotes(pluginConfig, context) {
  const basePlugin = await loadBasePlugin();
  const notes = await basePlugin.generateNotes(pluginConfig, {
    ...context,
    commits: deduplicateReleaseCommits(context.commits),
  });
  const dependencyReport = await collectDependencyReport(context);
  const transformedNotes = transformReleaseNotes(notes, context.nextRelease?.version, dependencyReport);

  await writeFile(RELEASE_NOTES_OUTPUT_PATH, transformedNotes, "utf8");

  return transformedNotes;
}

export { generateNotes };