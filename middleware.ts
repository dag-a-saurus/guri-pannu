import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, sessionCookieOptions, signSession, verifySession } from "./lib/session-token";

const PUBLIC_ADMIN_PAGES = ["/admin/login", "/admin/forgot-password", "/admin/reset-password"];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Hindi website: tell the root layout to render <html lang="hi">
  if (pathname === "/hi" || pathname.startsWith("/hi/")) {
    const h = new Headers(req.headers);
    h.set("x-lang", "hi");
    return NextResponse.next({ request: { headers: h } });
  }
  const isApi = pathname.startsWith("/api/admin");
  const isPublicAdminPage = PUBLIC_ADMIN_PAGES.some((p) => pathname === p || pathname.startsWith(p + "/"));

  const session = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);

  if (isPublicAdminPage) {
    if (session && pathname === "/admin/login") return NextResponse.redirect(new URL("/admin", req.url));
    return NextResponse.next();
  }

  if (!session) {
    if (isApi) {
      return NextResponse.json({ error: "Your session has expired. Please log in again." }, { status: 401 });
    }
    const url = new URL("/admin/login", req.url);
    if (pathname !== "/admin") url.searchParams.set("next", pathname + req.nextUrl.search);
    const res = NextResponse.redirect(url);
    if (req.cookies.has(SESSION_COOKIE)) res.cookies.set(SESSION_COOKIE, "", { ...sessionCookieOptions(), maxAge: 0 });
    return res;
  }

  // Sliding inactivity window: every admin request extends the session.
  const res = NextResponse.next();
  res.headers.set("Cache-Control", "no-store");
  res.cookies.set(SESSION_COOKIE, await signSession(session), sessionCookieOptions());
  return res;
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/admin/:path*", "/hi", "/hi/:path*"],
};
