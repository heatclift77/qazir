import { NextResponse } from "next/server";
import { requireSession, route } from "@/server/lib/http";
import { listProductsQuerySchema } from "@/server/modules/products/product.schema";
import { createProductSchema } from "@/server/modules/products/product.schema";
import { getContainer } from "@/server/container";

export const runtime = "nodejs";

export async function GET(req: Request) {
  return route(async () => {
    await requireSession();
    const { productService } = getContainer();
    const query = listProductsQuerySchema.parse(
      Object.fromEntries(new URL(req.url).searchParams)
    );
    const result = await productService.list(query);
    return NextResponse.json(result);
  });
}

export async function POST(req: Request) {
  return route(async () => {
    await requireSession(["admin"]);
    const { productService } = getContainer();
    const body = createProductSchema.parse(await req.json());
    const product = productService.create(body);
    return NextResponse.json(product, { status: 201 });
  });
}
