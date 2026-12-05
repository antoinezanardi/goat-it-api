import { Injectable, ServiceUnavailableException } from "@nestjs/common";
import { FetchHealthIndicator, HealthCheckService, MongooseHealthIndicator } from "@nestjs/terminus";

import { AppConfigService } from "@src/infrastructure/api/config/providers/services/app-config.service";
import { DOCS_ENDPOINT_HEALTH_CHECK_TIMEOUT_MS, DOCS_ENDPOINT_HEALTH_KEY, HEALTH_CHECK_UNAVAILABLE_MESSAGE, MONGOOSE_HEALTH_KEY } from "@src/infrastructure/api/health/constants/health.constants";
import { getSwaggerUrl } from "@src/infrastructure/api/server/swagger/helpers/swagger.helpers";

import type { HealthCheckResult, HealthIndicatorResult } from "@nestjs/terminus";

/**
 * Runs the readiness probes exposed by the health endpoint: the Mongo connection and, when Swagger is enabled, the documentation page.
 *
 * Every configured probe must pass; a failing probe becomes a 503 with a generic message so the response does not leak which dependency is down.
 */
@Injectable()
export class HealthService {
  public constructor(
    private readonly healthCheckService: HealthCheckService,
    private readonly mongoose: MongooseHealthIndicator,
    private readonly fetch: FetchHealthIndicator,
    private readonly appConfig: AppConfigService,
  ) {}

  /**
   * Runs every configured probe and returns their combined result.
   *
   * @throws `ServiceUnavailableException` when at least one probe fails, always with the same message; any other error is rethrown unchanged.
   */
  public async checkAppHealth(): Promise<HealthCheckResult> {
    const docsHealthIndicator = async(): Promise<HealthIndicatorResult<typeof DOCS_ENDPOINT_HEALTH_KEY>> => this.checkGoatItDocs();
    const healthIndicators = [
      async(): Promise<HealthIndicatorResult<typeof MONGOOSE_HEALTH_KEY>> => this.checkMongooseConnection(),
      ...(this.appConfig.isSwaggerEnabled ? [docsHealthIndicator] : []),
    ];

    try {
      return await this.healthCheckService.check(healthIndicators);
    } catch(error) {
      if (error instanceof ServiceUnavailableException) {
        throw new ServiceUnavailableException(HEALTH_CHECK_UNAVAILABLE_MESSAGE);
      }
      throw error;
    }
  }

  private async checkMongooseConnection(): Promise<HealthIndicatorResult<typeof MONGOOSE_HEALTH_KEY>> {
    return this.mongoose.pingCheck(MONGOOSE_HEALTH_KEY);
  }

  private async checkGoatItDocs(): Promise<HealthIndicatorResult<typeof DOCS_ENDPOINT_HEALTH_KEY>> {
    const documentationUrl = getSwaggerUrl(this.appConfig.serverBaseUrl);

    return this.fetch.pingCheck(DOCS_ENDPOINT_HEALTH_KEY, documentationUrl).withTimeout(DOCS_ENDPOINT_HEALTH_CHECK_TIMEOUT_MS);
  }
}