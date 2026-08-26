import { NextResponse } from "next/server";
import { requireSession, route } from "@/server/lib/http";
import { languageSchema } from "@/server/modules/settings/setting.schema";
import { getContainer } from "@/server/container";

export const runtime = "nodejs";

export async function GET() {
  return route(async () => {
    await requireSession();
    const { settingService } = getContainer();
    return NextResponse.json({ language: settingService.getLanguage() });
  });
}

export async function PUT(req: Request) {
  return route(async () => {
    await requireSession();
    const { settingService } = getContainer();
    const body = languageSchema.parse((await req.json()).language);
    settingService.setLanguage(body);
    return NextResponse.json({ language: settingService.getLanguage() });
  });
}
