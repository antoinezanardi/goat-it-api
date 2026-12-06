type LicenseException = {
  package: string;
  license: string;
  reason: string;
};

type LicenseExpressionAllowlist = {
  allowedLicenses: string[];
  exceptions: LicenseException[];
};

export type { LicenseException, LicenseExpressionAllowlist };