import type { Db } from "mongodb";

const SMOKE_COLLECTION = "migration_smoke";

async function up(database: Db): Promise<void> {
  await database.collection(SMOKE_COLLECTION).updateMany(
    { processed: { $exists: false } },
    { $set: { processed: true } },
  );
}

async function down(database: Db): Promise<void> {
  await database.collection(SMOKE_COLLECTION).updateMany(
    { processed: true },
    { $unset: { processed: "" } },
  );
}

export { down, up };