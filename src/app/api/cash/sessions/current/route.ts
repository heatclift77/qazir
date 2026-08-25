import { NextResponse } from "next/server";
import { requireSession, route } from "@/server/lib/http";
import { getContainer } from "@/server/container";

export const runtime = "nodejs";

export async function GET() {
  return route(async () => {
    const session = await requireSession(["admin", "kasir"]);
    const { cashService } = getContainer();
    const current = cashService.currentSession(Number(session.sub));
    return NextResponse.json({ session: current });
  });
}
