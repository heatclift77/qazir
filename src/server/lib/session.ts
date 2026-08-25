import { SignJWT, jwtVerify } from "jose";
import {
  resolveAuthSecret,
  SESSION_MAX_AGE_SECONDS,
  type SessionPayload,
} from "./session-types";

function secretKey(): Uint8Array {
  return new TextEncoder().encode(resolveAuthSecret());
}

export async function signSession(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(secretKey());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey());
    if (
      typeof payload.sub !== "string" ||
      typeof payload.username !== "string" ||
      typeof payload.name !== "string" ||
      typeof payload.role !== "string"
    ) {
      return null;
    }
    return {
      sub: payload.sub,
      username: payload.username,
      name: payload.name,
      role: payload.role === "admin" ? "admin" : "kasir",
    };
  } catch {
    return null;
  }
}

export { SESSION_COOKIE, SESSION_MAX_AGE_SECONDS } from "./session-types";
export type { SessionPayload } from "./session-types";
