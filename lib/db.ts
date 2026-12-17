import { parseEnv } from "@neon/env";
import { attachDatabasePool } from "@vercel/functions";
import { Pool } from "pg";

import neonConfig from "@/neon";

type DatabaseGlobal = typeof globalThis & {
  qrStudioPostgresPool?: Pool;
};

const globalForDatabase = globalThis as DatabaseGlobal;
let postgresPool: Pool | undefined;

export function getDatabasePool(): Pool {
  if (postgresPool) {
    return postgresPool;
  }

  const cachedPool = globalForDatabase.qrStudioPostgresPool;
  if (cachedPool) {
    postgresPool = cachedPool;
    return cachedPool;
  }

  const { postgres } = parseEnv(neonConfig, ["DATABASE_URL"]);
  const pool = new Pool({
    connectionString: postgres.databaseUrl,
    max: 5,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 5_000,
  });

  attachDatabasePool(pool);
  globalForDatabase.qrStudioPostgresPool = pool;
  postgresPool = pool;
  return pool;
}
