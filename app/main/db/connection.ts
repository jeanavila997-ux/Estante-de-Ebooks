import { DatabaseSync } from "node:sqlite";
import { getDbPath } from "../config";
import { SCHEMA_SQL } from "./schema";

let db: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (!db) throw new Error("DB não inicializado. Chame initDatabase() antes.");
  return db;
}

export function initDatabase() {
  const dbPath = getDbPath();
  db = new DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL");
  db.exec("PRAGMA foreign_keys = ON");

  db.exec(SCHEMA_SQL);
  migrate(db);

  console.log(`[db] aberto: ${dbPath}`);
}

// Migrações leves para bancos criados por versões anteriores.
function migrate(conn: DatabaseSync) {
  const cols = conn.prepare(`PRAGMA table_info(users)`).all() as {
    name: string;
  }[];
  if (!cols.some((c) => c.name === "must_change_password")) {
    conn.exec(
      `ALTER TABLE users ADD COLUMN must_change_password INTEGER NOT NULL DEFAULT 0`
    );
  }
}

export function closeDatabase() {
  try {
    db?.close();
  } catch {}
  db = null;
}