const SCRIPTS_DIRECTORY = "scripts";
const ALLOWED_TOP_LEVEL_DIRECTORIES = ["checks", "ci", "git", "release", "tests", "perf", "deploy", "setup", "shared"] as const;
const ALLOWED_TOP_LEVEL_FILES = ["README.md"] as const;
const ENTRY_TYPESCRIPT_SUFFIXES = [".constants.ts", ".types.ts", ".helpers.ts"] as const;
const DESCRIPTION_PATTERN = /(?:^#|\*)\s*Description:\s+\S/u;
const MAX_HEADER_LINES = 40;
const SHELL_SHEBANGS = ["#!/usr/bin/env bash", "#!/bin/sh"] as const;
const SHELL_STRICT_COMMANDS = ["set -euo pipefail", "set -eu"] as const;
const PACKAGE_JSON_FILENAME = "package.json";
const DOCKERFILE_NAME = "Dockerfile";
const GITHUB_DIRECTORY = ".github";
const HUSKY_DIRECTORY = ".husky";
const SCRIPT_PATH_PATTERN = /scripts\/[A-Za-z0-9_./-]+\.(?:sh|ts)/gu;
const SHARED_DIRECTORY = "shared";
const FIXTURES_DIRECTORY = "fixtures";

export {
  SCRIPTS_DIRECTORY,
  ALLOWED_TOP_LEVEL_DIRECTORIES,
  ALLOWED_TOP_LEVEL_FILES,
  ENTRY_TYPESCRIPT_SUFFIXES,
  DESCRIPTION_PATTERN,
  MAX_HEADER_LINES,
  SHELL_SHEBANGS,
  SHELL_STRICT_COMMANDS,
  PACKAGE_JSON_FILENAME,
  DOCKERFILE_NAME,
  GITHUB_DIRECTORY,
  HUSKY_DIRECTORY,
  SCRIPT_PATH_PATTERN,
  SHARED_DIRECTORY,
  FIXTURES_DIRECTORY,
};