import { NextResponse } from "next/server";
import { requireSession, route } from "@/server/lib/http";
import { currencySchema } from "@/server/modules/settings/setting.schema";
import { getContainer } from "@/server/container";

export const runtime = "nodejs";

export async function GET() {
  return route(async () => {
    await requireSession();
    const { settingService } = getContainer();
    return NextResponse.json({ currency: settingService.getCurrency() });
  });
}

export async function PUT(req: Request) {
  return route(async () => {
    await requireSession();
    const { settingService } = getContainer();
    const body = currencySchema.parse((await req.json()).currency);
    settingService.setCurrency(body);
    return NextResponse.json({ currency: settingService.getCurrency() });
  });
}
