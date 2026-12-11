import "dotenv/config";
import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) {
  throw new Error("DATABASE_URL is not set");
}

const client = new pg.Client({ connectionString: url });

async function main() {
  await client.connect();
  await client.query(`CREATE EXTENSION IF NOT EXISTS btree_gist`);

  await client.query(`
    CREATE UNIQUE INDEX IF NOT EXISTS "TableSession_one_active_per_table"
    ON "TableSession" ("tableId")
    WHERE "status" = 'ACTIVE'
  `);

  await client.query(`
    ALTER TABLE "TableBookingSlot" DROP CONSTRAINT IF EXISTS "TableBookingSlot_no_overlap_active"
  `);

  // Prisma DateTime maps to timestamp without time zone → use tsrange (not tstzrange)
  await client.query(`
    ALTER TABLE "TableBookingSlot"
      ADD CONSTRAINT "TableBookingSlot_no_overlap_active"
      EXCLUDE USING gist (
        "tableId" WITH =,
        tsrange("startAt", "endAt", '[)') WITH &&
      )
      WHERE ("status" = 'ACTIVE')
  `);

  console.log("[database] concurrency constraints applied");
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await client.end();
  });
