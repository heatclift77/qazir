import { NextResponse } from "next/server";
import { requireSession, route } from "@/server/lib/http";
import { getContainer } from "@/server/container";

export const runtime = "nodejs";

export async function GET() {
  return route(async () => {
    await requireSession(["admin"]);
    const { userService } = getContainer();
    return NextResponse.json({ data: userService.list() });
  });
}
