import { appendFileSync } from "node:fs";

function appendToSummary(lines: string[]): void {
  const summaryPath = process.env.GITHUB_STEP_SUMMARY;

  if (summaryPath !== undefined && summaryPath.length > 0) {
    appendFileSync(summaryPath, `${lines.join("\n")}\n`);
  }
}

function writeGitHubOutputs(outputs: Record<string, string>): void {
  const outputLines = Object.entries(outputs).map(([key, value]) => `${key}=${value}`);
  const outputPath = process.env.GITHUB_OUTPUT;

  if (outputPath !== undefined && outputPath.length > 0) {
    appendFileSync(outputPath, `${outputLines.join("\n")}\n`);

    return;
  }
  console.log(outputLines.join("\n"));
}

export { appendToSummary, writeGitHubOutputs };