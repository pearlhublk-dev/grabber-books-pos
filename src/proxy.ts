import { NextRequest, NextResponse } from "next/server";

const DEMO_COOKIE = "pos_session";
const PUBLIC_PATHS = ["/login", "/api/auth/login", "/api/health"];

/**
 * Optimistic auth guard (per Next.js guidance, real authorization lives in the
 * data layer via Supabase RLS). Accepts either a Supabase session cookie
 * (`sb-*-auth-token`) or the local demo session cookie.
 */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (PUBLIC_PATHS.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  const hasSupabaseSession = req.cookies
    .getAll()
    .some((c) => c.name.startsWith("sb-") && c.name.endsWith("-auth-token"));
  const hasDemoSession = Boolean(req.cookies.get(DEMO_COOKIE)?.value);

  if (!hasSupabaseSession && !hasDemoSession) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        { success: false, data: null, error: "Unauthorized" },
        { status: 401 },
      );
    }
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.png$).*)"],
};
