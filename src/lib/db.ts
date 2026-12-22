import { Pool } from "pg";

const globalForPg = globalThis as typeof globalThis & { nadaPool?: Pool };

export const db = globalForPg.nadaPool ?? new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : undefined,
  max: 5,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 8_000
});

if (process.env.NODE_ENV !== "production") globalForPg.nadaPool = db;
