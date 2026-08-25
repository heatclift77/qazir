import { NextRequest, NextResponse } from "next/server";
import { requireSession, route } from "@/server/lib/http";
import { getContainer } from "@/server/container";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(req: NextRequest, ctx: RouteContext) {
  return route(async () => {
    await requireSession(["admin", "kasir"]);
    const { id } = await ctx.params;
    const kind = new URL(req.url).searchParams.get("type") === "z" ? "z" : "x";
    const { cashService } = getContainer();
    return NextResponse.json(cashService.getSessionReport(Number(id), kind));
  });
}
