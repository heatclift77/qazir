import path from "node:path";
import { createDatabase, type Db } from "./connection";
import { migrate } from "./migrate";

let instance: Db | null = null;

export function getDb(): Db {
  if (!instance) {
    const filename =
      process.env.DATABASE_PATH ?? path.join(process.cwd(), "pos.db");
    instance = createDatabase(filename);
    migrate(instance);
  }
  return instance;
}

export { createDatabase } from "./connection";
