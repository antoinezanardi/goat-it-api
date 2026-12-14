import { randomUUID } from "node:crypto";
import { EventEmitter } from "node:events";

import { Test } from "@nestjs/testing";

import { AppConfigService } from "@src/infrastructure/api/config/providers/services/app-config.service";
import { DatabaseService } from "@src/infrastructure/database/providers/database.service";

import { createMockedAppConfigService } from "@mocks/infrastructure/api/config/providers/services/app-config.service.mock";
import { getMockedLoggerConstructor, getMockedLoggerInstance } from "@mocks/shared/nest/nest.mock";

import { createFakeMongoDatabaseConfigFromEnv } from "@faketories/infrastructure/api/config/config.faketory";

import type { MongooseModuleOptions } from "@nestjs/mongoose";
import type { TestingModule } from "@nestjs/testing";
import type { Connection } from "mongoose";

describe(DatabaseService, () => {
  let services: { database: DatabaseService };
  let mocks: {
    services: {
      appConfig: ReturnType<typeof createMockedAppConfigService>;
    };
  };

  beforeEach(async() => {
    mocks = {
      services: {
        appConfig: createMockedAppConfigService({
          mongoDbConfig: createFakeMongoDatabaseConfigFromEnv({
            host: "127.0.0.1",
            port: 27_018,
            database: "goat-it-test",
            username: "",
            password: "",
          }),
        }),
      },
    };
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DatabaseService,
        {
          provide: AppConfigService,
          useValue: mocks.services.appConfig,
        },
      ],
    }).compile();

    services = { database: module.get<DatabaseService>(DatabaseService) };
  });

  it("should log database connection message when instantiated.", () => {
    expect(getMockedLoggerConstructor()).toHaveBeenCalledExactlyOnceWith(DatabaseService.name);
  });

  describe(DatabaseService.prototype.createMongooseOptions, () => {
    it("should log database connecting message when called.", () => {
      services.database.createMongooseOptions();
      const mockedLoggerInstance = getMockedLoggerInstance();

      expect(mockedLoggerInstance.log).toHaveBeenCalledExactlyOnceWith("🍃 Connecting to the database...");
    });

    it("should return mongoose options when called.", () => {
      const options = services.database.createMongooseOptions();
      const expectedOptions: MongooseModuleOptions = {
        uri: "mongodb://127.0.0.1:27018",
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 5000,
        socketTimeoutMS: 10_000,
        bufferCommands: false,
        retryDelay: 3000,
        retryAttempts: 5,
        dbName: "goat-it-test",
        onConnectionCreate: expect.any(Function) as (connection: Connection) => Connection,
      };

      expect(options).toStrictEqual(expectedOptions);
    });

    it("should return an authenticated URI when credentials are configured.", () => {
      const mongodbUsername = `user-${randomUUID()}`;
      const mongodbPassword = randomUUID();
      mocks.services.appConfig.mongoDbConfig = createFakeMongoDatabaseConfigFromEnv({
        host: "127.0.0.1",
        port: 27_018,
        database: "goat-it-test",
        username: mongodbUsername,
        password: mongodbPassword,
      });
      const options = services.database.createMongooseOptions();

      expect(options.uri).toBe(`mongodb://${mongodbUsername}:${mongodbPassword}@127.0.0.1:27018?authSource=goat-it-test`);
    });

    it("should percent-encode credentials in the URI when they contain reserved characters.", () => {
      const mongodbUsername = `${randomUUID()}@:/?#[]`;
      const mongodbPassword = `${randomUUID()}@:/?#[]`;
      mocks.services.appConfig.mongoDbConfig = createFakeMongoDatabaseConfigFromEnv({
        host: "127.0.0.1",
        port: 27_018,
        database: "goat-it-test",
        username: mongodbUsername,
        password: mongodbPassword,
      });
      const options = services.database.createMongooseOptions();

      expect(options.uri).toBe(`mongodb://${encodeURIComponent(mongodbUsername)}:${encodeURIComponent(mongodbPassword)}@127.0.0.1:27018?authSource=goat-it-test`);
    });

    it("should omit authentication settings when the username is empty.", () => {
      mocks.services.appConfig.mongoDbConfig = createFakeMongoDatabaseConfigFromEnv({
        host: "127.0.0.1",
        port: 27_018,
        database: "goat-it-test",
        username: "",
        password: randomUUID(),
      });
      const options = services.database.createMongooseOptions();

      expect(options.uri).toBe("mongodb://127.0.0.1:27018");
    });

    it("should omit authentication settings when the password is empty.", () => {
      mocks.services.appConfig.mongoDbConfig = createFakeMongoDatabaseConfigFromEnv({
        host: "127.0.0.1",
        port: 27_018,
        database: "goat-it-test",
        username: `user-${randomUUID()}`,
        password: "",
      });
      const options = services.database.createMongooseOptions();

      expect(options.uri).toBe("mongodb://127.0.0.1:27018");
    });

    it("should disable mongoose command buffering when called.", () => {
      const options = services.database.createMongooseOptions();

      expect(options.bufferCommands).toBe(false);
    });

    it("should set up connection event listeners when onConnectionCreate option is called.", () => {
      const options = services.database.createMongooseOptions();
      const mockedConnection = new EventEmitter() as unknown as Connection;
      (options.onConnectionCreate as (connection: object) => void)(mockedConnection);
      mockedConnection.emit("connected");
      const mockedLoggerInstance = getMockedLoggerInstance();

      expect(mockedLoggerInstance.log).toHaveBeenCalledWith("🍀 Database connection established");
    });
  });

  describe(DatabaseService.prototype["onMongooseConnectionCreate"], () => {
    it("should log database connected message when connection emits connected event.", () => {
      const fakeConnection = new EventEmitter() as unknown as Connection;
      services.database["onMongooseConnectionCreate"](fakeConnection);
      fakeConnection.emit("connected");
      const mockedLoggerInstance = getMockedLoggerInstance();

      expect(mockedLoggerInstance.log).toHaveBeenCalledExactlyOnceWith("🍀 Database connection established");
    });

    it("should log database disconnected message when connection emits disconnected event.", () => {
      const fakeConnection = new EventEmitter() as unknown as Connection;
      services.database["onMongooseConnectionCreate"](fakeConnection);
      fakeConnection.emit("disconnected");
      const mockedLoggerInstance = getMockedLoggerInstance();

      expect(mockedLoggerInstance.warn).toHaveBeenCalledExactlyOnceWith("⚠️ Database connection lost");
    });

    it("should not throw an error when called.", () => {
      const fakeConnection = new EventEmitter() as unknown as Connection;

      expect(() => services.database["onMongooseConnectionCreate"](fakeConnection)).not.toThrow();
    });
  });
});