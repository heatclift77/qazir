import { NextResponse } from "next/server";
import { requireSession, route } from "@/server/lib/http";
import { updateProductSchema } from "@/server/modules/products/product.schema";
import { getContainer } from "@/server/container";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ id: string }>;
}

function parseId(raw: string): number {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) throw new Error("ID tidak valid");
  return id;
}

export async function GET(_req: Request, ctx: RouteContext) {
  return route(async () => {
    await requireSession();
    const { id } = await ctx.params;
    const { productService } = getContainer();
    return NextResponse.json(productService.getById(parseId(id)));
  });
}

export async function PATCH(req: Request, ctx: RouteContext) {
  return route(async () => {
    await requireSession(["admin"]);
    const { id } = await ctx.params;
    const { productService } = getContainer();
    const body = updateProductSchema.parse(await req.json());
    return NextResponse.json(productService.update(parseId(id), body));
  });
}

export async function DELETE(_req: Request, ctx: RouteContext) {
  return route(async () => {
    await requireSession(["admin"]);
    const { id } = await ctx.params;
    const { productService } = getContainer();
    productService.archive(parseId(id));
    return new NextResponse(null, { status: 204 });
  });
}
