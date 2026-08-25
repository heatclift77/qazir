import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const SESSION_COOKIE = "pos_session";
const AUTH_SECRET =
  process.env.AUTH_SECRET ?? "qazir-dev-secret-change-me";

const PUBLIC_PAGES = ["/login"];
const ADMIN_ONLY_PAGES = ["/pengguna"];

async function getSessionRole(
  token: string | undefined
): Promise<{ valid: boolean; role: string | null }> {
  if (!token) return { valid: false, role: null };
  try {
    const key = new TextEncoder().encode(AUTH_SECRET);
    const { payload } = await jwtVerify(token, key);
    return {
      valid: true,
      role: typeof payload.role === "string" ? payload.role : null,
    };
  } catch {
    return { valid: false, role: null };
  }
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const session = await getSessionRole(token);

  // Halaman login: jika sudah login, arahkan ke dashboard.
  if (PUBLIC_PAGES.includes(pathname)) {
    if (session.valid) {
      return NextResponse.redirect(new URL("/", req.url));
    }
    return NextResponse.next();
  }

  // API publik: login & logout.
  if (pathname.startsWith("/api/auth/login") || pathname.startsWith("/api/auth/logout")) {
    return NextResponse.next();
  }

  // API selain rute publik wajib terautentikasi.
  if (pathname.startsWith("/api")) {
    if (!session.valid) {
      return NextResponse.json(
        { error: "Silakan login terlebih dahulu" },
        { status: 401 }
      );
    }
    return NextResponse.next();
  }

  // Halaman aplikasi wajib terautentikasi.
  if (!session.valid) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Pembatasan halaman khusus admin.
  if (
    ADMIN_ONLY_PAGES.some((p) => pathname === p || pathname.startsWith(`${p}/`)) &&
    session.role !== "admin"
  ) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
