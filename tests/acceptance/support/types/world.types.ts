import { World } from "@cucumber/cucumber";
import { ofetch } from "ofetch";
import { model } from "mongoose";

import { QUESTION_MONGOOSE_SCHEMA, QuestionMongooseSchema } from "@question/infrastructure/persistence/mongoose/schemas/question.mongoose.schema";

import { QUESTION_THEME_MONGOOSE_SCHEMA, QuestionThemeMongooseSchema } from "@question-theme/infrastructure/persistence/mongoose/schemas/question-theme.mongoose.schema";

import { getAppBaseUrl } from "@acceptance-support/helpers/setup/app.helpers";
import { fetchOversizedBodyResponse } from "@acceptance-support/helpers/request.helpers";
import {
  MONGO_READINESS_FAILPOINT,
  MONGO_READINESS_FAILPOINT_ERROR_CODE,
  MONGO_READINESS_FAILPOINT_FAIL_COMMANDS,
} from "@acceptance-support/constants/mongo.constants";

import type { Model } from "mongoose";
import type { ChildProcessWithoutNullStreams } from "node:child_process";
import type { FetchResponse, $Fetch, FetchOptions } from "ofetch";
import type { AppOversizedBodyFetchOptions } from "@acceptance-support/types/app.types";

class GoatItWorld extends World {
  public lastFetchResponse?: FetchResponse<unknown>;

  public appProcess?: ChildProcessWithoutNullStreams;

  public readonly models: {
    questions: Model<QuestionMongooseSchema>;
    questionThemes: Model<QuestionThemeMongooseSchema>;
  } = {
    questions: model<QuestionMongooseSchema>(QuestionMongooseSchema.name, QUESTION_MONGOOSE_SCHEMA),
    questionThemes: model<QuestionThemeMongooseSchema>(QuestionThemeMongooseSchema.name, QUESTION_THEME_MONGOOSE_SCHEMA),
  };

  public payload: Record<string, unknown> = {};

  public lastPayload: Record<string, unknown> = {};

  private readonly fetchInstance: $Fetch;

  private isMongoReadinessFailpointActive = false;

  public constructor(options: ConstructorParameters<typeof World>[0]) {
    super(options);

    this.fetchInstance = ofetch.create({
      baseURL: getAppBaseUrl(),
      onRequest: () => {
        this.prepareForRequest();
      },
      onResponse: ({ response }) => {
        this.lastFetchResponse = response;
      },
    });
  }

  public async fetchAndStoreResponse(endpoint: string, fetchOptions?: FetchOptions): Promise<void> {
    try {
      await this.fetchInstance(endpoint, fetchOptions);
    } catch(error) {
      if (!this.lastFetchResponse) {
        throw error;
      }
    }
  }

  public async enableMongoReadinessFailpoint(): Promise<void> {
    await this.runMongoAdminCommand({
      configureFailPoint: MONGO_READINESS_FAILPOINT,
      mode: { times: 1 },
      data: {
        failCommands: [...MONGO_READINESS_FAILPOINT_FAIL_COMMANDS],
        errorCode: MONGO_READINESS_FAILPOINT_ERROR_CODE,
      },
    });
    this.isMongoReadinessFailpointActive = true;
  }

  public async disableMongoReadinessFailpoint(): Promise<void> {
    if (!this.isMongoReadinessFailpointActive) {
      return;
    }
    await this.runMongoAdminCommand({
      configureFailPoint: MONGO_READINESS_FAILPOINT,
      mode: "off",
    });
    this.isMongoReadinessFailpointActive = false;
  }

  public async fetchOversizedBodyAndStoreResponse(endpoint: string, options: AppOversizedBodyFetchOptions): Promise<void> {
    this.prepareForRequest();
    this.lastFetchResponse = await fetchOversizedBodyResponse(endpoint, options);
  }

  public expectLastResponseText(): string {
    if (!this.lastFetchResponse) {
      throw new Error("No response stored. Did you forget to call fetchAndStoreResponse()?");
    }
    const { _data: data } = this.lastFetchResponse;

    if (typeof data !== "string") {
      throw new TypeError("The last response data is not of type string.");
    }
    return data;
  }

  public expectLastResponseHeaderToBe(headerName: string, expectedValue: string): void {
    if (!this.lastFetchResponse) {
      throw new Error("No response stored. Did you forget to call fetchAndStoreResponse()?");
    }
    const headerValue = this.lastFetchResponse.headers.get(headerName);

    if (headerValue !== expectedValue) {
      throw new Error(`Expected the last response header "${headerName}" to be "${expectedValue}", but received: ${String(headerValue)}`);
    }
  }

  public expectLastResponseHeaderToBeAbsent(headerName: string): void {
    if (!this.lastFetchResponse) {
      throw new Error("No response stored. Did you forget to call fetchAndStoreResponse()?");
    }
    const headerValue = this.lastFetchResponse.headers.get(headerName);

    if (headerValue !== null) {
      throw new Error(`Expected the last response header "${headerName}" to be absent, but received: ${headerValue}`);
    }
  }

  public expectLastResponseHeaderToBePresent(headerName: string): void {
    if (!this.lastFetchResponse) {
      throw new Error("No response stored. Did you forget to call fetchAndStoreResponse()?");
    }
    const headerValue = this.lastFetchResponse.headers.get(headerName);

    if (headerValue === null) {
      throw new Error(`Expected the last response header "${headerName}" to be present, but it was absent.`);
    }
  }

  public expectLastResponseHeaderNotToContain(headerName: string, forbiddenValue: string): void {
    if (!this.lastFetchResponse) {
      throw new Error("No response stored. Did you forget to call fetchAndStoreResponse()?");
    }
    const headerValue = this.lastFetchResponse.headers.get(headerName);

    if (headerValue === null) {
      return;
    }
    const headerTokens = headerValue.split(",").map((token: string): string => token.trim().toLowerCase());

    if (headerTokens.includes(forbiddenValue.toLowerCase())) {
      throw new Error(`Expected the last response header "${headerName}" not to contain "${forbiddenValue}", but received: ${headerValue}`);
    }
  }

  public expectLastResponseHeaderToMatch(headerName: string, pattern: RegExp): void {
    if (!this.lastFetchResponse) {
      throw new Error("No response stored. Did you forget to call fetchAndStoreResponse()?");
    }
    const headerValue = this.lastFetchResponse.headers.get(headerName);

    if (headerValue === null || !pattern.test(headerValue)) {
      throw new Error(`Expected the last response header "${headerName}" to match "${String(pattern)}", but received: ${String(headerValue)}`);
    }
  }

  public expectLastResponseHeaderNotToBe(headerName: string, unexpectedValue: string): void {
    if (!this.lastFetchResponse) {
      throw new Error("No response stored. Did you forget to call fetchAndStoreResponse()?");
    }
    const headerValue = this.lastFetchResponse.headers.get(headerName);

    if (headerValue === unexpectedValue) {
      throw new Error(`Expected the last response header "${headerName}" not to be "${unexpectedValue}", but received: ${headerValue}`);
    }
  }

  public expectLastResponseJson<T>(schema: { parse: (_data: unknown) => T }): T {
    if (!this.lastFetchResponse) {
      throw new Error("No response stored. Did you forget to call fetchAndStoreResponse()?");
    }
    const { _data: data } = this.lastFetchResponse;

    return schema.parse(data);
  }

  private async runMongoAdminCommand(command: Record<string, unknown>): Promise<void> {
    const { db: mongoDatabase } = this.models.questions.db;
    if (!mongoDatabase) {
      throw new Error("The acceptance MongoDB connection is not established.");
    }
    await mongoDatabase.admin().command(command);
  }

  private prepareForRequest(): void {
    this.lastFetchResponse = undefined;
    this.lastPayload = { ...this.payload };
    this.payload = {};
  }
}

export { GoatItWorld };