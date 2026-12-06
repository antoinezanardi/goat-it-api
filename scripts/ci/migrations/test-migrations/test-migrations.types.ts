import type { Db, MongoClient } from "mongodb";

type MigrationCommand = "status" | "up" | "down";

type MigrationSmokeDocument = {
  _id: string;
  processed?: boolean;
};

type MigrationDatabase = {
  client: MongoClient;
  database: Db;
};

export type { MigrationCommand, MigrationSmokeDocument, MigrationDatabase };