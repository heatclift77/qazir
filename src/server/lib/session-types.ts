export type UserRole = "admin" | "kasir";

export interface SessionPayload {
  sub: string;
  username: string;
  name: string;
  role: UserRole;
}

export const SESSION_COOKIE = "pos_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

export function resolveAuthSecret(): string {
  return process.env.AUTH_SECRET ?? "qazir-dev-secret-change-me";
}
