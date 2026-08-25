import Database from "better-sqlite3";

export type Db = Database.Database;

export function createDatabase(filename: string): Db {
  const db = new Database(filename);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  return db;
}
