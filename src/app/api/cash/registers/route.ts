import { NextResponse } from "next/server";
import { requireSession, route } from "@/server/lib/http";
import { createRegisterSchema } from "@/server/modules/cash/cash.schema";
import { getContainer } from "@/server/container";

export const runtime = "nodejs";

export async function GET() {
  return route(async () => {
    await requireSession();
    const { cashService } = getContainer();
    return NextResponse.json({ data: cashService.listRegisters() });
  });
}

export async function POST(req: Request) {
  return route(async () => {
    await requireSession(["admin"]);
    const { cashService } = getContainer();
    const body = createRegisterSchema.parse(await req.json());
    return NextResponse.json(cashService.createRegister(body.name), { status: 201 });
  });
}
