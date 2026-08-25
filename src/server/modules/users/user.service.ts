import { HttpError } from "@/server/lib/http";
import { hashPassword } from "@/server/lib/password";
import type { UserRepository, UserDto } from "./user.repository";
import type { CreateUserInput, UpdateUserInput } from "./user.schema";

export interface UserService {
  list(): UserDto[];
  getById(id: number): UserDto;
  create(input: CreateUserInput): UserDto;
  update(id: number, input: UpdateUserInput): UserDto;
  remove(id: number): void;
}

export function createUserService(users: UserRepository): UserService {
  function getOrThrow(id: number) {
    const user = users.findById(id);
    if (!user) throw new HttpError(404, "Pengguna tidak ditemukan");
    return user;
  }

  return {
    list(): UserDto[] {
      return users.findAll().map((u) => ({
        id: u.id,
        username: u.username,
        name: u.name,
        role: u.role,
        isActive: u.is_active === 1,
        createdAt: u.created_at,
      }));
    },

    getById(id: number): UserDto {
      return toDto(getOrThrow(id));
    },

    create(input: CreateUserInput): UserDto {
      if (users.findByUsername(input.username)) {
        throw new HttpError(409, `Username "${input.username}" sudah digunakan`);
      }
      const created = users.create({
        username: input.username,
        name: input.name,
        role: input.role,
        passwordHash: hashPassword(input.password),
      });
      return toDto(created);
    },

    update(id: number, input: UpdateUserInput): UserDto {
      const existing = getOrThrow(id);

      if (existing.role === "admin" && input.isActive === false) {
        ensureNotLastActiveAdmin(existing.id);
      }
      if (existing.role === "admin" && input.role === "kasir") {
        ensureNotLastActiveAdmin(existing.id);
      }

      const updated = users.update(id, {
        name: input.name,
        role: input.role,
        isActive: input.isActive,
        passwordHash: input.password ? hashPassword(input.password) : undefined,
      });
      if (!updated) throw new HttpError(404, "Pengguna tidak ditemukan");
      return toDto(updated);
    },

    remove(id: number): void {
      const user = getOrThrow(id);
      if (user.role === "admin") {
        ensureNotLastActiveAdmin(user.id);
      }
      users.remove(id);
    },
  };

  function ensureNotLastActiveAdmin(userId: number): void {
    const activeAdmins = users.countActiveByRole("admin");
    const target = users.findById(userId);
    if (target?.role === "admin" && target.is_active === 1 && activeAdmins <= 1) {
      throw new HttpError(400, "Minimal harus ada satu admin aktif");
    }
  }
}

function toDto(row: {
  id: number;
  username: string;
  name: string;
  role: string;
  is_active: number;
  created_at: string | null;
}) {
  return {
    id: row.id,
    username: row.username,
    name: row.name,
    role: row.role as "admin" | "kasir",
    isActive: row.is_active === 1,
    createdAt: row.created_at,
  };
}
