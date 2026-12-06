type PublishChannel = "beta" | "latest";

type PublishDecision = {
  channel: PublishChannel;
  distTag: PublishChannel;
  version: string;
  isPublish: boolean;
};

export type { PublishChannel, PublishDecision };