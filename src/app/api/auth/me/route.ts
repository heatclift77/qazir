import { NextResponse } from "next/server";
import { HttpError, requireSession, route } from "@/server/lib/http";
import { getContainer } from "@/server/container";

export const runtime = "nodejs";

export async function GET() {
  return route(async () => {
    const session = await requireSession();
    const { userService } = getContainer();
    const user = userService.getById(Number(session.sub));
    if (!user.isActive) throw new HttpError(403, "Akun dinonaktifkan");
    return NextResponse.json({ user });
  });
}
