import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5432/hospeda"
});

async function migrate() {
  const client = await pool.connect();
  try {
    console.log('Starting migration...');

    // 1. Add tenantId column (nullable for now)
    await client.query(`ALTER TABLE "ExtraService" ADD COLUMN IF NOT EXISTS "tenantId" TEXT`);
    console.log('1. Added tenantId column');

    // 2. Populate tenantId from property
    await client.query(`
      UPDATE "ExtraService" es
      SET "tenantId" = p."tenantId"
      FROM "Property" p
      WHERE es."propertyId" = p.id
    `);
    console.log('2. Populated tenantId from property');

    // 3. Create PropertyExtraService table
    await client.query(`
      CREATE TABLE IF NOT EXISTS "PropertyExtraService" (
          "propertyId" TEXT NOT NULL,
          "extraServiceId" TEXT NOT NULL,
          PRIMARY KEY ("propertyId", "extraServiceId")
      )
    `);
    console.log('3. Created PropertyExtraService table');

    // 4. Populate PropertyExtraService from existing data
    await client.query(`
      INSERT INTO "PropertyExtraService" ("propertyId", "extraServiceId")
      SELECT "propertyId", "id" FROM "ExtraService"
      WHERE "propertyId" IS NOT NULL
      ON CONFLICT DO NOTHING
    `);
    console.log('4. Populated PropertyExtraService');

    // 5. Add foreign keys to PropertyExtraService
    await client.query(`ALTER TABLE "PropertyExtraService" DROP CONSTRAINT IF EXISTS "PropertyExtraService_propertyId_fkey"`);
    await client.query(`
      ALTER TABLE "PropertyExtraService"
      ADD CONSTRAINT "PropertyExtraService_propertyId_fkey"
      FOREIGN KEY ("propertyId") REFERENCES "Property"("id") ON DELETE CASCADE ON UPDATE CASCADE
    `);
    await client.query(`ALTER TABLE "PropertyExtraService" DROP CONSTRAINT IF EXISTS "PropertyExtraService_extraServiceId_fkey"`);
    await client.query(`
      ALTER TABLE "PropertyExtraService"
      ADD CONSTRAINT "PropertyExtraService_extraServiceId_fkey"
      FOREIGN KEY ("extraServiceId") REFERENCES "ExtraService"("id") ON DELETE CASCADE ON UPDATE CASCADE
    `);
    console.log('5. Added foreign keys to PropertyExtraService');

    // 6. Drop old propertyId column and its constraints
    await client.query(`ALTER TABLE "ExtraService" DROP CONSTRAINT IF EXISTS "ExtraService_propertyId_fkey"`);
    await client.query(`DROP INDEX IF EXISTS "ExtraService_propertyId_idx"`);
    await client.query(`ALTER TABLE "ExtraService" DROP COLUMN IF EXISTS "propertyId"`);
    console.log('6. Dropped propertyId column');

    // 7. Make tenantId NOT NULL and add foreign key
    await client.query(`ALTER TABLE "ExtraService" ALTER COLUMN "tenantId" SET NOT NULL`);
    await client.query(`ALTER TABLE "ExtraService" DROP CONSTRAINT IF EXISTS "ExtraService_tenantId_fkey"`);
    await client.query(`
      ALTER TABLE "ExtraService"
      ADD CONSTRAINT "ExtraService_tenantId_fkey"
      FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE
    `);
    console.log('7. Made tenantId NOT NULL and added foreign key');

    // 8. Add index on tenantId
    await client.query(`DROP INDEX IF EXISTS "ExtraService_tenantId_idx"`);
    await client.query(`CREATE INDEX "ExtraService_tenantId_idx" ON "ExtraService"("tenantId")`);
    console.log('8. Added index on tenantId');

    console.log('Migration completed successfully!');
  } finally {
    client.release();
    await pool.end();
  }
}

migrate().catch(console.error);
