type ConventionViolation = {
  filePath: string;
  message: string;
};

type ScriptEntry = {
  filePath: string;
  baseName: string;
  directory: string;
};

export type { ConventionViolation, ScriptEntry };