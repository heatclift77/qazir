import type { Db } from "@/server/db/connection";
import type { UserRole } from "@/server/lib/session-types";

export interface UserRow {
  id: number;
  username: string;
  name: string;
  role: UserRole;
  password_hash: string;
  is_active: number;
  created_at: string | null;
  updated_at: string | null;
}

export interface UserDto {
  id: number;
  username: string;
  name: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string | null;
}

export interface CreateUserValues {
  username: string;
  name: string;
  role: UserRole;
  passwordHash: string;
}

export interface UpdateUserValues {
  name?: string;
  role?: UserRole;
  passwordHash?: string;
  isActive?: boolean;
}

export interface UserRepository {
  findAll(): UserRow[];
  findById(id: number): UserRow | undefined;
  findByUsername(username: string): UserRow | undefined;
  create(values: CreateUserValues): UserRow;
  update(id: number, values: UpdateUserValues): UserRow | undefined;
  remove(id: number): void;
  countActiveByRole(role: UserRole): number;
}

function parseRole(role: string): UserRole {
  return role === "admin" ? "admin" : "kasir";
}

function mapRow(row: UserRow): UserRow {
  return { ...row, role: parseRole(row.role) };
}

export function toUserDto(row: UserRow): UserDto {
  return {
    id: row.id,
    username: row.username,
    name: row.name,
    role: row.role,
    isActive: row.is_active === 1,
    createdAt: row.created_at,
  };
}

export function createUserRepository(db: Db): UserRepository {
  return {
    findAll(): UserRow[] {
      return (
        db.prepare("SELECT * FROM users ORDER BY id ASC").all() as UserRow[]
      ).map(mapRow);
    },

    findById(id: number): UserRow | undefined {
      const row = db.prepare("SELECT * FROM users WHERE id = ?").get(id) as
        | UserRow
        | undefined;
      return row ? mapRow(row) : undefined;
    },

    findByUsername(username: string): UserRow | undefined {
      const row = db
        .prepare("SELECT * FROM users WHERE username = ?")
        .get(username) as UserRow | undefined;
      return row ? mapRow(row) : undefined;
    },

    create(values: CreateUserValues): UserRow {
      const now = new Date().toISOString();
      const info = db
        .prepare(
          `INSERT INTO users (username, name, role, password_hash, is_active, created_at, updated_at)
           VALUES (?, ?, ?, ?, 1, ?, ?)`
        )
        .run(values.username, values.name, values.role, values.passwordHash, now, now);
      return this.findById(Number(info.lastInsertRowid))!;
    },

    update(id: number, values: UpdateUserValues): UserRow | undefined {
      const sets: string[] = [];
      const params: unknown[] = [];

      if (values.name !== undefined) {
        sets.push("name = ?");
        params.push(values.name);
      }
      if (values.role !== undefined) {
        sets.push("role = ?");
        params.push(values.role);
      }
      if (values.passwordHash !== undefined) {
        sets.push("password_hash = ?");
        params.push(values.passwordHash);
      }
      if (values.isActive !== undefined) {
        sets.push("is_active = ?");
        params.push(values.isActive ? 1 : 0);
      }
      if (sets.length === 0) return this.findById(id);

      sets.push("updated_at = ?");
      params.push(new Date().toISOString());
      params.push(id);

      db.prepare(`UPDATE users SET ${sets.join(", ")} WHERE id = ?`).run(...params);
      return this.findById(id);
    },

    remove(id: number): void {
      db.prepare("DELETE FROM users WHERE id = ?").run(id);
    },

    countActiveByRole(role: UserRole): number {
      return (
        db
          .prepare("SELECT COUNT(*) AS c FROM users WHERE role = ? AND is_active = 1")
          .get(role) as { c: number }
      ).c;
    },
  };
}
