import { Logger, Injectable } from "@nestjs/common";

import { AppConfigService } from "@src/infrastructure/api/config/providers/services/app-config.service";
import {
  DATABASE_CONNECTION_TIMEOUT_MS,
  DATABASE_RETRY_ATTEMPTS,
  DATABASE_RETRY_DELAY_MS,
  DATABASE_SOCKET_TIMEOUT_MS,
} from "@src/infrastructure/database/constants/database.constants";

import type { MongooseModuleOptions, MongooseOptionsFactory } from "@nestjs/mongoose";
import type { Connection } from "mongoose";

/**
 * Builds the Mongoose connection options from the environment and logs connection lifecycle events.
 */
@Injectable()
export class DatabaseService implements MongooseOptionsFactory {
  private readonly logger = new Logger(DatabaseService.name);

  public constructor(private readonly appConfig: AppConfigService) {}

  /**
   * Builds the connection URI from the configured host, port and optional credentials, authenticating against the configured database.
   *
   * Timeouts, retry count and retry delay are bounded and configurable only through the constants, and the call logs once per app start.
   * `socketTimeoutMS` bounds inactivity on an established socket; it is not a total query deadline, since the driver may retry
   * a read and a command with ongoing socket activity can outlast it. `bufferCommands` is disabled, so a model operation
   * issued while MongoDB is unavailable fails within the 5-second `serverSelectionTimeoutMS` when the driver cannot select a server,
   * instead of buffering for the Mongoose default window; an operation sent on a socket the driver still considers usable waits up to
   * `socketTimeoutMS`, and a retryable read may start another server-selection window.
   */
  public createMongooseOptions(): MongooseModuleOptions {
    this.logger.log("🍃 Connecting to the database...");
    const { host, port, database, username, password } = this.appConfig.mongoDbConfig;
    const hasCredentials = username !== "" && password !== "";
    const credentials = hasCredentials ? `${encodeURIComponent(username)}:${encodeURIComponent(password)}@` : "";
    const authSource = hasCredentials ? `?authSource=${encodeURIComponent(database)}` : "";

    return {
      uri: `mongodb://${credentials}${host}:${port}${authSource}`,
      serverSelectionTimeoutMS: DATABASE_CONNECTION_TIMEOUT_MS,
      connectTimeoutMS: DATABASE_CONNECTION_TIMEOUT_MS,
      socketTimeoutMS: DATABASE_SOCKET_TIMEOUT_MS,
      bufferCommands: false,
      retryDelay: DATABASE_RETRY_DELAY_MS,
      retryAttempts: DATABASE_RETRY_ATTEMPTS,
      dbName: database,
      onConnectionCreate: connection => this.onMongooseConnectionCreate(connection),
    };
  }

  private onMongooseConnectionCreate(connection: Connection): void {
    connection.on("connected", () => {
      this.logger.log("🍀 Database connection established");
    });

    connection.on("disconnected", () => {
      this.logger.warn("⚠️ Database connection lost");
    });
  }
}