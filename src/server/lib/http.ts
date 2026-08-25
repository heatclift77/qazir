import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { SESSION_COOKIE, verifySessionToken, type SessionPayload } from "./session";

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message);
    this.name = "HttpError";
  }
}

export function toErrorResponse(error: unknown): NextResponse {
  if (error instanceof HttpError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  if (error instanceof ZodError) {
    const first = error.issues[0];
    return NextResponse.json(
      { error: first?.message ?? "Data tidak valid" },
      { status: 422 }
    );
  }
  console.error("[api]", error);
  return NextResponse.json(
    { error: "Terjadi kesalahan pada server" },
    { status: 500 }
  );
}

export function route(handler: () => Promise<NextResponse>): Promise<NextResponse> {
  return handler().catch(toErrorResponse);
}

export async function requireSession(roles?: Array<"admin" | "kasir">): Promise<SessionPayload> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) throw new HttpError(401, "Silakan login terlebih dahulu");

  const session = await verifySessionToken(token);
  if (!session) throw new HttpError(401, "Sesi tidak valid atau sudah berakhir");

  if (roles && !roles.includes(session.role)) {
    throw new HttpError(403, "Anda tidak memiliki akses untuk aksi ini");
  }
  return session;
}
