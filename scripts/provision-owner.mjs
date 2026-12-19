import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import net from "node:net";
import readline from "node:readline";

import { hashPassword } from "better-auth/crypto";
import pg from "pg";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 12;
const MAX_PASSWORD_LENGTH = 128;

function parseEnvFile(source) {
  const values = {};
  for (const line of source.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const separator = trimmed.indexOf("=");
    if (separator <= 0) continue;
    const key = trimmed.slice(0, separator).trim();
    let value = trimmed.slice(separator + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    values[key] = value;
  }
  return values;
}

async function loadEnvFile(filePath, override) {
  let source;
  try {
    source = await fs.readFile(filePath, "utf8");
  } catch (error) {
    if (error && error.code === "ENOENT") return false;
    throw error;
  }

  const values = parseEnvFile(source);
  for (const [key, value] of Object.entries(values)) {
    if (override || process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
  return true;
}

async function loadProvisionEnv() {
  const envFile = readArgument("env-file-path");
  if (envFile) {
    const loaded = await loadEnvFile(path.resolve(envFile), true);
    if (!loaded) {
      throw new Error(`Env file not found: ${envFile}`);
    }
    return;
  }

  await loadEnvFile(path.resolve(".env"), false);
}

function readArgument(name) {
  const prefix = `--${name}=`;
  const arg = process.argv.slice(2).find((value) => value.startsWith(prefix));
  return arg ? arg.slice(prefix.length) : undefined;
}

async function promptHidden(question) {
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    throw new Error("Set ADMIN_PASSWORD when running without an interactive terminal.");
  }

  return new Promise((resolve) => {
    const input = process.stdin;
    const output = process.stdout;
    const rl = readline.createInterface({ input, output, terminal: true });
    const originalWrite = output.write.bind(output);
    output.write = (chunk, ...rest) => {
      if (typeof chunk === "string" && chunk.includes(question)) {
        return originalWrite(chunk, ...rest);
      }
      return true;
    };
    rl.question(question, (answer) => {
      output.write = originalWrite;
      rl.close();
      output.write("\n");
      resolve(answer);
    });
  });
}

function validateInput(email, password) {
  const normalizedEmail = email.trim().toLowerCase();
  if (!EMAIL_PATTERN.test(normalizedEmail) || normalizedEmail.length > 254) {
    throw new Error("Enter a valid owner email address.");
  }
  if (
    password.length < MIN_PASSWORD_LENGTH ||
    password.length > MAX_PASSWORD_LENGTH
  ) {
    throw new Error(
      `Owner password must be ${MIN_PASSWORD_LENGTH}-${MAX_PASSWORD_LENGTH} characters.`,
    );
  }
  return normalizedEmail;
}

async function main() {
  if (typeof net.setDefaultAutoSelectFamilyAttemptTimeout === "function") {
    net.setDefaultAutoSelectFamilyAttemptTimeout(3_000);
  }
  try {
    await loadProvisionEnv();
  } catch (error) {
    console.error(
      error instanceof Error ? error.message : "Owner provisioning failed.",
    );
    process.exitCode = 1;
    return;
  }

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error("DATABASE_URL is required.");
    process.exitCode = 1;
    return;
  }

  const email = readArgument("email") ?? process.env.ADMIN_EMAIL ?? "";
  let password = process.env.ADMIN_PASSWORD;
  if (!password) {
    password = await promptHidden("New owner password: ");
  }
  const normalizedEmail = validateInput(email, password);

  const pool = new pg.Pool({
    connectionString: databaseUrl,
    max: 1,
    connectionTimeoutMillis: 10_000,
  });

  try {
    const schema = await pool.query(
      "SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'catalog_entry'",
    );
    if (schema.rowCount === 0) {
      throw new Error("Run `npm run db:migrate` before provisioning the owner.");
    }

    const passwordHash = await hashPassword(password);
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const existing = await client.query(
        'SELECT "id" FROM "user" WHERE lower("email") = lower($1)',
        [normalizedEmail],
      );
      let userId;
      if (existing.rowCount) {
        userId = existing.rows[0].id;
        await client.query(
          'UPDATE "user" SET "name" = $2, "email" = $3, "emailVerified" = true, "updatedAt" = now() WHERE "id" = $1',
          [userId, "QR Studio Owner", normalizedEmail],
        );
        const account = await client.query(
          'SELECT "id" FROM "account" WHERE "userId" = $1 AND "providerId" = $2',
          [userId, "credential"],
        );
        if (account.rowCount) {
          await client.query(
            'UPDATE "account" SET "accountId" = $2, "password" = $3, "updatedAt" = now() WHERE "id" = $1',
            [account.rows[0].id, userId, passwordHash],
          );
        } else {
          await client.query(
            'INSERT INTO "account" ("id", "accountId", "providerId", "userId", "password", "createdAt", "updatedAt") VALUES ($1, $2, $3, $4, $5, now(), now())',
            [crypto.randomUUID(), userId, "credential", userId, passwordHash],
          );
        }
        await client.query('DELETE FROM "session" WHERE "userId" = $1', [
          userId,
        ]);
      } else {
        userId = crypto.randomUUID();
        await client.query(
          'INSERT INTO "user" ("id", "name", "email", "emailVerified", "image", "createdAt", "updatedAt") VALUES ($1, $2, $3, true, NULL, now(), now())',
          [userId, "QR Studio Owner", normalizedEmail],
        );
        await client.query(
          'INSERT INTO "account" ("id", "accountId", "providerId", "userId", "password", "createdAt", "updatedAt") VALUES ($1, $2, $3, $4, $5, now(), now())',
          [crypto.randomUUID(), userId, "credential", userId, passwordHash],
        );
      }

      await client.query(
        'INSERT INTO admin_audit_event ("actor_user_id", "actor_email", "action", "entity_type", "entity_id", "metadata") VALUES ($1, $2, $3, $4, $5, $6::jsonb)',
        [
          userId,
          normalizedEmail,
          existing.rowCount ? "admin.owner.password_reset" : "admin.owner.provisioned",
          "admin_identity",
          userId,
          JSON.stringify({ source: "cli" }),
        ],
      );
      await client.query("COMMIT");
      console.log(
        existing.rowCount
          ? `Updated owner ${normalizedEmail}. Existing sessions were revoked.`
          : `Provisioned owner ${normalizedEmail}.`,
      );
      console.log(
        `Set ADMIN_EMAIL=${normalizedEmail} in .env if it is not already set.`,
      );
      if (process.env.ADMIN_PASSWORD) {
        console.log("Remove ADMIN_PASSWORD from the env file after this reset.");
      }
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error(
      error instanceof Error ? error.message : "Owner provisioning failed.",
    );
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

await main();
