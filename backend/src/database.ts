import { Pool } from "pg";
import type { QueryResult, QueryResultRow } from "pg";
import { newDb } from "pg-mem";

import { config } from "./config.js";

type DatabaseClient = {
  query: <TRow extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[],
  ) => Promise<QueryResult<TRow>>;
  end: () => Promise<void>;
};

const memoryDatabase = newDb({
  autoCreateForeignKeyIndices: true,
});

const memoryAdapter = memoryDatabase.adapters.createPg();

const client: DatabaseClient = config.databaseUrl
  ? new Pool({
      connectionString: config.databaseUrl,
    })
  : new memoryAdapter.Pool();

export const databaseMode = config.databaseUrl ? "postgresql" : "pg-mem";

export async function query<TRow extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[],
) {
  return client.query<TRow>(text, params);
}

export async function initializeDatabase() {
  await query(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS check_ins (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      check_in_date TEXT NOT NULL,
      note TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE(user_id, check_in_date)
    );
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS issues (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      recent_problem TEXT NOT NULL,
      next_step_analysis TEXT NOT NULL,
      solution TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
}

export async function closeDatabase() {
  await client.end();
}
