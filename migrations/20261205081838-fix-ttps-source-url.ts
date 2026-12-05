import { ObjectId } from "mongodb";

import type { Db } from "mongodb";

const LEGACY_QUESTION_ID = new ObjectId("6ade1fbd6d369fcd2011dce0");
const LEGACY_SOURCE_URL = "ttps://www.loc.gov/everyday-mysteries/technology/item/how-does-an-hourglass-measure-time/";
const CORRECTED_SOURCE_URL = "https://www.loc.gov/everyday-mysteries/technology/item/how-does-an-hourglass-measure-time/";
const MIGRATION_MARKER_FIELD = "migrationMarkers.fixTtpsSourceUrl";

async function up(database: Db): Promise<void> {
  await database.collection("questions").updateOne(
    { _id: LEGACY_QUESTION_ID, sourceUrls: LEGACY_SOURCE_URL },
    { $set: { "sourceUrls.$": CORRECTED_SOURCE_URL, [MIGRATION_MARKER_FIELD]: true } },
  );
}

async function down(database: Db): Promise<void> {
  await database.collection("questions").updateOne(
    { _id: LEGACY_QUESTION_ID, sourceUrls: CORRECTED_SOURCE_URL, [MIGRATION_MARKER_FIELD]: true },
    { $set: { "sourceUrls.$": LEGACY_SOURCE_URL }, $unset: { [MIGRATION_MARKER_FIELD]: "" } },
  );
}

export { down, up };