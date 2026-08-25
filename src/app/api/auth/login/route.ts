import { NextResponse } from "next/server";
import { route } from "@/server/lib/http";
import { SESSION_COOKIE, SESSION_MAX_AGE_SECONDS } from "@/server/lib/session";
import { loginSchema } from "@/server/modules/auth/auth.service";
import { getContainer } from "@/server/container";

export const runtime = "nodejs";

export async function POST(req: Request) {
  return route(async () => {
    const { authService } = getContainer();
    const body = loginSchema.parse(await req.json());
    const { token, user } = await authService.login(body);

    const res = NextResponse.json({ user });
    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: SESSION_MAX_AGE_SECONDS,
    });
    return res;
  });
}
