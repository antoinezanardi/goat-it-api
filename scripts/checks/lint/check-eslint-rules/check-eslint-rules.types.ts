type EslintRuleInfo = {
  fullName: string;
  ruleName: string;
  plugin: string;
  isDeprecated: boolean;
  docsUrl: string | undefined;
};

type MinimalRule = {
  meta?: {
    deprecated?: unknown;
    docs?: {
      url?: string;
    };
  };
};

type PluginWithRules = {
  rules: Record<string, MinimalRule>;
};

export type { EslintRuleInfo, MinimalRule, PluginWithRules };