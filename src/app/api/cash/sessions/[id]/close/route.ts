import { NextResponse } from "next/server";
import { requireSession, route } from "@/server/lib/http";
import { closeSessionSchema } from "@/server/modules/cash/cash.schema";
import { getContainer } from "@/server/container";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(req: Request, ctx: RouteContext) {
  return route(async () => {
    const session = await requireSession(["admin", "kasir"]);
    const { id } = await ctx.params;
    const { cashService } = getContainer();
    const body = closeSessionSchema.parse(await req.json());
    const zReport = cashService.closeSession(
      { id: Number(session.sub), role: session.role, name: session.name },
      Number(id),
      body
    );
    return NextResponse.json(zReport);
  });
}
