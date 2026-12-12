// One database for local and deployed:
//   • Deployed: the Launchpad sets DATABASE_URL to your team's own Postgres database.
//   • On your laptop: no DATABASE_URL, so it uses PGlite, real Postgres running inside Node and
//     saved in ./.data (nothing to install). Set DATABASE_URL yourself to use any other Postgres.

import { mkdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { sql } from "drizzle-orm";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import pg from "pg";
import * as schema from "./schema.ts";

export type Db = ReturnType<typeof drizzlePglite<typeof schema>>;

async function initialize(db:Db) {
  await db.execute(sql`CREATE TABLE IF NOT EXISTS village_lights (
    circle text NOT NULL, visitor text NOT NULL, choice text NOT NULL, PRIMARY KEY(circle,visitor)
  )`);
  await db.execute(sql`CREATE TABLE IF NOT EXISTS practice_sessions (
    digest text PRIMARY KEY, person text NOT NULL, expires timestamptz NOT NULL
  )`);
  await db.execute(sql`CREATE TABLE IF NOT EXISTS journal (
    person text NOT NULL, item text NOT NULL, value text NOT NULL, PRIMARY KEY(person,item)
  )`);
  await db.execute(sql`CREATE TABLE IF NOT EXISTS care (
    ref text PRIMARY KEY, person text NOT NULL, owner text, status text NOT NULL
  )`);
  await db.execute(sql`ALTER TABLE care ADD COLUMN IF NOT EXISTS due text`);
}

function postgresPool(url: string): pg.Pool {
  // The Launchpad's database requires TLS. Its certificate isn't in Node's default list, and the
  // connection never leaves AWS's private network, so encrypt without verifying the certificate.
  const parsed = new URL(url);
  const needsTls = parsed.searchParams.get("sslmode") === "require";
  parsed.searchParams.delete("sslmode");
  return new pg.Pool({
    connectionString: parsed.toString(),
    ssl: needsTls ? { rejectUnauthorized: false } : undefined,
    max: 5,
  });
}

/** Open the database and make sure the tables exist. `dataDir` is for tests. */
export async function openDb(
  databaseUrl = process.env.DATABASE_URL,
  dataDir = "./.data/pglite",
): Promise<{ db: Db; kind: "postgres" | "local"; close: () => Promise<void> }> {
  if (databaseUrl) {
    const pool = postgresPool(databaseUrl);
    const db = drizzlePg(pool, { schema }) as unknown as Db;
    await initialize(db);
    return { db, kind: "postgres", close: () => pool.end() };
  }
  if (!dataDir.includes("://")) mkdirSync(dataDir, { recursive: true });
  const client = new PGlite(dataDir);
  const db = drizzlePglite(client, { schema });
  await initialize(db);
  return { db, kind: "local", close: () => client.close() };
}
