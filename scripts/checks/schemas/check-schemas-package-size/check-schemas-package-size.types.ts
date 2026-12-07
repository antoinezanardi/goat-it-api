type SizeLimitCheck = {
  name?: string;
  size?: number;
  sizeLimit?: number;
  passed?: boolean;
};

type PackedTarballSummary = {
  size: number;
  unpackedSize: number;
  entryCount: number;
};

type SizeBaseline = {
  tolerancePercent: number;
  packedBytes: number;
  unpackedBytes: number;
  entryCount: number;
};

export type { SizeLimitCheck, PackedTarballSummary, SizeBaseline };