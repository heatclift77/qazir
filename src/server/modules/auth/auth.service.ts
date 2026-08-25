import { z } from "zod";
import { verifyPassword } from "@/server/lib/password";
import { signSession } from "@/server/lib/session";
import type { SessionPayload } from "@/server/lib/session-types";
import { toUserDto, type UserRepository } from "@/server/modules/users/user.repository";
import { HttpError } from "@/server/lib/http";

export const loginSchema = z.object({
  username: z.string().trim().min(1, "Username wajib diisi"),
  password: z.string().min(1, "Password wajib diisi"),
});

export type LoginInput = z.infer<typeof loginSchema>;

export interface AuthService {
  login(input: LoginInput): Promise<{ token: string; user: ReturnType<typeof toUserDto> }>;
}

export function createAuthService(users: UserRepository): AuthService {
  return {
    async login(input) {
      const user = users.findByUsername(input.username);
      if (!user || !verifyPassword(input.password, user.password_hash)) {
        throw new HttpError(401, "Username atau password salah");
      }
      if (user.is_active !== 1) {
        throw new HttpError(403, "Akun Anda dinonaktifkan. Hubungi admin.");
      }

      const payload: SessionPayload = {
        sub: String(user.id),
        username: user.username,
        name: user.name,
        role: user.role,
      };
      const token = await signSession(payload);
      return { token, user: toUserDto(user) };
    },
  };
}
