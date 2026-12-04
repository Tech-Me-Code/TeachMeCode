import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

/**
 * Redirection optimiste uniquement : la présence du cookie ne prouve pas que
 * la session est valide. Chaque page protégée appelle requireUser() côté serveur.
 */
export function proxy(request: NextRequest) {
  const sessionCookie = getSessionCookie(request);

  if (!sessionCookie) {
    const url = new URL("/connexion", request.url);
    url.searchParams.set("redirect", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/tableau-de-bord/:path*", "/compte/:path*", "/studio/:path*", "/admin/:path*"],
};
