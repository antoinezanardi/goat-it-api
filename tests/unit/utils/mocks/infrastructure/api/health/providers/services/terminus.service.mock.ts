import { createFakeHealthCheckResult, createFakeHealthIndicatorResult } from "@faketories/infrastructure/api/health/health.faketory";

import type { HealthCheckResult, HealthIndicatorResult } from "@nestjs/terminus";
import type { Mock } from "vitest";

type HealthCheckIndicatorServiceStub = {
  // Acceptable as this stub mirrors the third-party @nestjs/terminus pingCheck signature
  // eslint-disable-next-line unicorn/prefer-options-parameter
  pingCheck: (key: string, url?: string, options?: { timeout?: number }) => Promise<HealthIndicatorResult>;
};

type MockedHealthIndicatorService = {
  [K in keyof HealthCheckIndicatorServiceStub]: Mock<HealthCheckIndicatorServiceStub[K]>
};

type FetchHealthIndicatorAttemptStub = {
  withTimeout: (timeout: number) => Promise<HealthIndicatorResult>;
};

type FetchHealthIndicatorServiceStub = {
  pingCheck: (key: string, url: string) => FetchHealthIndicatorAttemptStub;
};

type MockedFetchHealthIndicatorService = {
  [K in keyof FetchHealthIndicatorServiceStub]: Mock<FetchHealthIndicatorServiceStub[K]>
};

type HealthCheckServiceStub = {
  check: (checks: (() => Promise<HealthIndicatorResult>)[]) => Promise<HealthCheckResult>;
};

type MockedHealthCheckService = { [K in keyof HealthCheckServiceStub]: Mock<HealthCheckServiceStub[K]> };

function createMockedTerminusHealthIndicatorService(overrides: Partial<MockedHealthIndicatorService> = {}): MockedHealthIndicatorService {
  return {
    pingCheck: vi.fn<HealthCheckIndicatorServiceStub["pingCheck"]>().mockResolvedValue(createFakeHealthIndicatorResult()),
    ...overrides,
  };
}

function createMockedTerminusFetchHealthIndicatorService(overrides: Partial<MockedFetchHealthIndicatorService> = {}): MockedFetchHealthIndicatorService {
  return {
    pingCheck: vi.fn<FetchHealthIndicatorServiceStub["pingCheck"]>().mockReturnValue({
      withTimeout: vi.fn<FetchHealthIndicatorAttemptStub["withTimeout"]>().mockResolvedValue(createFakeHealthIndicatorResult()),
    }),
    ...overrides,
  };
}

function createMockedTerminusHealthCheckService(overrides: Partial<MockedHealthCheckService> = {}): MockedHealthCheckService {
  return {
    check: vi.fn<HealthCheckServiceStub["check"]>().mockResolvedValue(createFakeHealthCheckResult()),
    ...overrides,
  };
}

export {
  createMockedTerminusHealthIndicatorService,
  createMockedTerminusFetchHealthIndicatorService,
  createMockedTerminusHealthCheckService,
};

export type { FetchHealthIndicatorAttemptStub };