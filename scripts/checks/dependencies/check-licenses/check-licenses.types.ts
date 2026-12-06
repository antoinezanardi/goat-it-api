type SbomLicenseEntry = {
  license?: {
    id?: string;
    name?: string;
  };
  expression?: string;
};

type SbomComponent = {
  "name": string;
  "group"?: string;
  "version"?: string;
  "licenses"?: SbomLicenseEntry[];
  "bom-ref"?: string;
  "purl"?: string;
};

type SbomDependency = {
  ref: string;
  dependsOn?: string[];
};

type SbomMetadata = {
  component?: {
    "bom-ref"?: string;
    "purl"?: string;
  };
};

type Sbom = {
  components?: SbomComponent[];
  dependencies?: SbomDependency[];
  metadata?: SbomMetadata;
};

type RootPackage = {
  dependencies?: Record<string, string>;
  optionalDependencies?: Record<string, string>;
};

export type { SbomLicenseEntry, SbomComponent, SbomDependency, SbomMetadata, Sbom, RootPackage };