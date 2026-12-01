import { NextResponse, type NextRequest } from "next/server";
import { isPublicPath, ROUTES } from "@/lib/routes";
import { updateSession } from "@/lib/supabase/proxy";

/** Pages that only make sense for a visitor who is signed out. */
const GUEST_ONLY_PATHS: readonly string[] = [ROUTES.login, ROUTES.register];

/** A redirect that keeps the session cookies and cache headers of `from`. */
const redirectTo = (request: NextRequest, pathname: string, from: NextResponse) => {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = "";

  const redirect = NextResponse.redirect(url);
  for (const cookie of from.cookies.getAll()) {
    redirect.cookies.set(cookie);
  }
  for (const header of ["cache-control", "expires", "pragma"]) {
    const value = from.headers.get(header);
    if (value) redirect.headers.set(header, value);
  }
  return redirect;
};

/**
 * Keeps the session fresh and sends signed-out visitors to the login page.
 *
 * This is a first, optimistic gate only. The real authorization happens in
 * the data access layer (src/lib/dal) and in the database's row-level
 * security.
 */
export const proxy = async (request: NextRequest) => {
  const { response, isSignedIn } = await updateSession(request);
  const { pathname } = request.nextUrl;

  if (!isSignedIn && !isPublicPath(pathname)) {
    return redirectTo(request, ROUTES.login, response);
  }
  if (isSignedIn && GUEST_ONLY_PATHS.includes(pathname)) {
    return redirectTo(request, ROUTES.home, response);
  }
  return response;
};

export const config = {
  matcher: [
    // Everything except Next.js internals, static files, and the PWA
    // entry points (service worker and manifest), which must be reachable
    // without a session.
    "/((?!_next/static|_next/image|favicon.ico|sw.js|manifest.webmanifest|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?|webmanifest)$).*)",
  ],
};
