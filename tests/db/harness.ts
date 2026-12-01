import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";

const MIGRATIONS_DIR = join(process.cwd(), "supabase", "migrations");
const STUB_FILE = join(process.cwd(), "tests", "db", "supabase-stub.sql");

type Role = "teen" | "parent";
type Row = Record<string, unknown>;

type Session = {
  /** Runs one statement as this session's role and returns its rows. */
  query: <T extends Row = Row>(sql: string, params?: unknown[]) => Promise<T[]>;
  /** Runs one statement and returns how many rows it affected. */
  execute: (sql: string, params?: unknown[]) => Promise<number>;
};

export type TestDatabase = {
  createUser: (role: Role, displayName: string) => Promise<string>;
  /** A signed-in user, subject to row-level security. */
  as: (userId: string) => Session;
  /** A visitor who is not signed in. */
  asAnon: () => Session;
  /** The database owner, bypassing row-level security. Test setup only. */
  admin: Session;
  close: () => Promise<void>;
};

const readMigrations = (): string[] =>
  readdirSync(MIGRATIONS_DIR)
    .filter((file) => file.endsWith(".sql"))
    .sort()
    .map((file) => readFileSync(join(MIGRATIONS_DIR, file), "utf8"));

/**
 * Builds a fresh in-process Postgres with the Supabase stand-ins and every
 * migration applied, in order.
 */
export const createTestDatabase = async (): Promise<TestDatabase> => {
  const db = new PGlite();
  await db.exec(readFileSync(STUB_FILE, "utf8"));
  for (const migration of readMigrations()) {
    await db.exec(migration);
  }

  const runAs = async <T>(
    role: "anon" | "authenticated",
    userId: string,
    run: () => Promise<T>,
  ): Promise<T> => {
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [userId]);
    await db.exec(`set role ${role}`);
    try {
      return await run();
    } finally {
      await db.exec("reset role");
      await db.query("select set_config('request.jwt.claim.sub', '', false)");
    }
  };

  const session = (role: "anon" | "authenticated", userId: string): Session => ({
    query: <T extends Row = Row>(sql: string, params: unknown[] = []) =>
      runAs(role, userId, async () => (await db.query<T>(sql, params)).rows),
    execute: (sql, params = []) =>
      runAs(role, userId, async () => (await db.query(sql, params)).affectedRows ?? 0),
  });

  const admin: Session = {
    query: async <T extends Row = Row>(sql: string, params: unknown[] = []) =>
      (await db.query<T>(sql, params)).rows,
    execute: async (sql, params = []) => (await db.query(sql, params)).affectedRows ?? 0,
  };

  return {
    createUser: async (role, displayName) => {
      const [user] = await admin.query<{ id: string }>(
        "insert into auth.users (raw_user_meta_data) values ($1) returning id",
        [{ role, display_name: displayName }],
      );
      if (!user) throw new Error("User was not created");
      return user.id;
    },
    as: (userId) => session("authenticated", userId),
    asAnon: () => session("anon", ""),
    admin,
    close: () => db.close(),
  };
};
