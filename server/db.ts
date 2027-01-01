import { mkdirSync } from 'node:fs'
import pg from 'pg'

export interface Db { q<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]>; tx<T>(f: (db: Db) => Promise<T>): Promise<T>; close(): Promise<void> }

/** Numbered, append-only migrations. Never edit one that has shipped: add another. */
const MIGRATIONS: string[] = [
  `CREATE TABLE users (
     id uuid PRIMARY KEY DEFAULT gen_random_uuid(), email text NOT NULL UNIQUE, name text NOT NULL,
     password_hash text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
   CREATE TABLE sessions (
     token_hash text PRIMARY KEY, user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
     created_at timestamptz NOT NULL DEFAULT now(), expires_at timestamptz NOT NULL);
   CREATE INDEX sessions_user ON sessions(user_id);
   -- every graded submission, kept forever: the source of history and feedback
   CREATE TABLE attempts (
     id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
     step_id text NOT NULL, stage_id text NOT NULL, kind text NOT NULL, score int NOT NULL, total int NOT NULL, passed boolean NOT NULL,
     submission jsonb NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
   CREATE INDEX attempts_user ON attempts(user_id, id DESC);
   CREATE INDEX attempts_step ON attempts(user_id, step_id);
   -- first time a step was passed: the only input of the progression engine
   CREATE TABLE step_passes (
     user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE, step_id text NOT NULL,
     passed_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (user_id, step_id));
   -- unfinished lab topologies and the free sandbox
   CREATE TABLE workspaces (
     user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE, key text NOT NULL, state jsonb NOT NULL,
     updated_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (user_id, key));`,
  `-- stages a learner has had open, and whether they completed them: both stay so when the course changes
   CREATE TABLE stage_opens (
     user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE, stage_id text NOT NULL,
     done boolean NOT NULL DEFAULT false, opened_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (user_id, stage_id));`,
]

async function migrate(db: Db) {
  await db.q('CREATE TABLE IF NOT EXISTS schema_version (version int PRIMARY KEY)')
  const [{ v }] = await db.q<{ v: number }>('SELECT coalesce(max(version), 0)::int AS v FROM schema_version')
  for (let i = v; i < MIGRATIONS.length; i++) {
    await db.tx(async (t) => {
      for (const s of MIGRATIONS[i].replace(/^\s*--.*$/gm, '').split(';').map((x) => x.trim()).filter(Boolean)) await t.q(s)
      await t.q('INSERT INTO schema_version VALUES ($1)', [i + 1])
    })
  }
}

/** PostgreSQL when a URL is given; otherwise PGlite, the same database compiled to WebAssembly, for development and tests. */
export async function openDb(url: string | undefined, dataDir?: string): Promise<Db> {
  let db: Db
  if (url) {
    const pool = new pg.Pool({ connectionString: url, max: 10 })
    pool.on('error', (e) => console.error('database pool error', e.message))
    const wrap = (c: { query: (s: string, p?: unknown[]) => Promise<{ rows: unknown[] }> }) => async <T>(s: string, p?: unknown[]) => (await c.query(s, p)).rows as T[]
    db = {
      q: wrap(pool),
      async tx(f) {
        const c = await pool.connect()
        try { await c.query('BEGIN'); const r = await f({ q: wrap(c), tx: () => { throw new Error('nested transaction') }, close: async () => {} }); await c.query('COMMIT'); return r } catch (e) { await c.query('ROLLBACK').catch(() => {}); throw e } finally { c.release() }
      },
      close: () => pool.end(),
    }
  } else {
    const { PGlite } = await import('@electric-sql/pglite')
    if (dataDir) mkdirSync(dataDir, { recursive: true })
    const lite = dataDir ? new PGlite(dataDir) : new PGlite()
    db = {
      q: async <T>(s: string, p?: unknown[]) => (await lite.query(s, p)).rows as T[],
      tx: (f) => lite.transaction((t) => f({ q: async <T>(s: string, p?: unknown[]) => (await t.query(s, p)).rows as T[], tx: () => { throw new Error('nested transaction') }, close: async () => {} })) as Promise<never>,
      close: () => lite.close(),
    }
  }
  await migrate(db)
  return db
}
