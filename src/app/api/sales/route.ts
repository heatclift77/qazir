import { NextResponse } from "next/server";
import { requireSession, route } from "@/server/lib/http";
import { checkoutSchema, listSalesQuerySchema } from "@/server/modules/sales/sale.schema";
import { getContainer } from "@/server/container";

export const runtime = "nodejs";

export async function GET(req: Request) {
  return route(async () => {
    await requireSession();
    const { saleService } = getContainer();
    const query = listSalesQuerySchema.parse(
      Object.fromEntries(new URL(req.url).searchParams)
    );
    const result = await saleService.list(query);
    return NextResponse.json(result);
  });
}

export async function POST(req: Request) {
  return route(async () => {
    const session = await requireSession(["admin", "kasir"]);
    const { saleService } = getContainer();
    const body = checkoutSchema.parse(await req.json());
    const sale = await saleService.checkout(body, {
      id: Number(session.sub),
      name: session.name,
    });
    return NextResponse.json(sale, { status: 201 });
  });
}
