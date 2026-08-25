import { NextResponse } from "next/server";
import { requireSession, route } from "@/server/lib/http";
import { openSessionSchema } from "@/server/modules/cash/cash.schema";
import { getContainer } from "@/server/container";

export const runtime = "nodejs";

export async function GET(req: Request) {
  return route(async () => {
    await requireSession();
    const { cashService } = getContainer();
    const page = Number(new URL(req.url).searchParams.get("page") ?? 1) || 1;
    const result = await cashService.listSessions({ page, pageSize: 15 });
    return NextResponse.json(result);
  });
}

export async function POST(req: Request) {
  return route(async () => {
    const session = await requireSession(["admin", "kasir"]);
    const { cashService } = getContainer();
    const body = openSessionSchema.parse(await req.json());
    const opened = cashService.openSession(
      { id: Number(session.sub), role: session.role, name: session.name },
      body
    );
    return NextResponse.json(opened, { status: 201 });
  });
}
