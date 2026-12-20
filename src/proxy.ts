import { NextResponse, type NextRequest } from "next/server";

const ADMIN_SESSION_COOKIE = "__vedhamya_admin";

/**
 * Fast first gate for /admin/* routes (except /admin/login).
 * Only checks that the session cookie exists so unauthenticated requests and
 * prefetches redirect cleanly before React Suspense rendering runs.
 * Full cryptographic + expiry + allowlist verification stays in requireAdminSession()
 * and every /api/admin/* route handler.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/admin/login" || pathname.startsWith("/admin/login/")) {
    return NextResponse.next();
  }

  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) {
    const loginUrl = new URL("/admin/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
