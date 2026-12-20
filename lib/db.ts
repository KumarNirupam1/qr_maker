import "server-only";
import net from "node:net";

import { parseEnv } from "@neon/env";
import { attachDatabasePool } from "@vercel/functions";
import { Pool } from "pg";

import { normalizePostgresSslMode } from "@/lib/db-url";
import neonConfig from "@/neon";

// Node's default 250ms Happy Eyeballs attempt timeout is too short for some
// Neon regions, where an unreachable address family can consume several tries.
if (typeof net.setDefaultAutoSelectFamilyAttemptTimeout === "function") {
  net.setDefaultAutoSelectFamilyAttemptTimeout(3_000);
}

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
    connectionString: normalizePostgresSslMode(postgres.databaseUrl),
    max: 5,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 10_000,
  });

  attachDatabasePool(pool);
  globalForDatabase.qrStudioPostgresPool = pool;
  postgresPool = pool;
  return pool;
}
