import { NextRequest, NextResponse } from "next/server";
import { requireSession, route } from "@/server/lib/http";
import { movementSchema } from "@/server/modules/cash/cash.schema";
import { getContainer } from "@/server/container";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  return route(async () => {
    await requireSession();
    const sessionId = Number(new URL(req.url).searchParams.get("sessionId"));
    if (!Number.isInteger(sessionId) || sessionId <= 0) {
      return NextResponse.json({ error: "sessionId wajib diisi" }, { status: 400 });
    }
    const { cashService } = getContainer();
    return NextResponse.json({ data: cashService.listMovements(sessionId) });
  });
}

export async function POST(req: Request) {
  return route(async () => {
    const session = await requireSession(["admin", "kasir"]);
    const { cashService } = getContainer();
    const body = movementSchema.parse(await req.json());
    cashService.addMovement(
      { id: Number(session.sub), role: session.role, name: session.name },
      body
    );
    return new NextResponse(null, { status: 204 });
  });
}
