type OxlintRuleEntry = {
  scope: string;
  value: string;
  docs_url: string;
};

type OxlintConfig = {
  rules?: Record<string, unknown>;
  overrides?: { rules?: Record<string, unknown> }[];
};

type OptionDrift = {
  ruleName: string;
  eslintEntry: unknown;
  oxlintEntry: unknown;
};

type OptionParityReport = {
  comparedCount: number;
  drift: OptionDrift[];
};

export type { OxlintRuleEntry, OxlintConfig, OptionDrift, OptionParityReport };