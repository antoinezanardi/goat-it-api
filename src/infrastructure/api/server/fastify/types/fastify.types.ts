type FastifyTrustProxy = false | string;

type FastifyClientError = Error & { code?: string };

export type { FastifyClientError, FastifyTrustProxy };