import type { Db } from "mongodb";

async function up(database: Db): Promise<void> {
  await database.command({ ping: 1 });
}

async function down(database: Db): Promise<void> {
  await database.command({ ping: 1 });
}

export { down, up };