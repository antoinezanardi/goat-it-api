import { DOCS_ENDPOINT_HEALTH_KEY, MONGOOSE_HEALTH_KEY } from "@src/infrastructure/api/health/constants/health.constants";
import { createAppHealthDtoFromHealthCheckResult } from "@src/infrastructure/api/health/mappers/health.mappers";

import { createFakeAppHealthDto, createFakeHealthCheckResult } from "@faketories/infrastructure/api/health/health.faketory";

describe(createAppHealthDtoFromHealthCheckResult, () => {
  it("should map a HealthCheckResult to an AppHealthDto when called.", () => {
    const healthCheckResult = createFakeHealthCheckResult();
    const appHealthDto = createAppHealthDtoFromHealthCheckResult(healthCheckResult);
    const expectedAppHealthDto = createFakeAppHealthDto({
      status: healthCheckResult.status,
      details: {
        [MONGOOSE_HEALTH_KEY]: healthCheckResult.details[MONGOOSE_HEALTH_KEY],
        [DOCS_ENDPOINT_HEALTH_KEY]: healthCheckResult.details[DOCS_ENDPOINT_HEALTH_KEY],
      },
    });

    expect(appHealthDto).toStrictEqual(expectedAppHealthDto);
  });

  it("should omit the documentation health detail when it is absent from the health check result.", () => {
    const healthCheckResult = createFakeHealthCheckResult({
      details: {
        [MONGOOSE_HEALTH_KEY]: { status: "up" },
      },
    });

    const appHealthDto = createAppHealthDtoFromHealthCheckResult(healthCheckResult);

    expect(appHealthDto.details).not.toHaveProperty(DOCS_ENDPOINT_HEALTH_KEY);
  });
});