import { Pool } from "pg";

const globalForDb = globalThis as unknown as { vetCloudPool?: Pool };

/** Server-only PostgreSQL pool for Neon. */
export function getDb() {
  if (!globalForDb.vetCloudPool) {
    globalForDb.vetCloudPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 5,
      ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : undefined,
    });
  }

  return globalForDb.vetCloudPool;
}

