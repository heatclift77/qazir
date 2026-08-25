import { NextResponse } from "next/server";
import { requireSession, route } from "@/server/lib/http";
import { getContainer } from "@/server/container";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_req: Request, ctx: RouteContext) {
  return route(async () => {
    await requireSession();
    const { id } = await ctx.params;
    const saleId = Number(id);
    if (!Number.isInteger(saleId) || saleId <= 0) {
      return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
    }
    const { saleService } = getContainer();
    const sale = await saleService.getDetail(saleId);
    return NextResponse.json(sale);
  });
}
