import { z } from "zod";
import type { UserRole } from "@/server/lib/session-types";

export const createUserSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "Username minimal 3 karakter")
    .max(32, "Username maksimal 32 karakter")
    .regex(/^[a-zA-Z0-9_.]+$/, "Username hanya boleh huruf, angka, titik, dan underscore"),
  name: z.string().trim().min(1, "Nama wajib diisi").max(80, "Nama maksimal 80 karakter"),
  role: z.enum(["admin", "kasir"]).default("kasir"),
  password: z.string().min(6, "Password minimal 6 karakter").max(72),
});

export const updateUserSchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  role: z.enum(["admin", "kasir"]).optional(),
  password: z.string().min(6, "Password minimal 6 karakter").max(72).optional(),
  isActive: z.boolean().optional(),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type { UserRole };
