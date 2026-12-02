import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

const PROTECTED = ["/proyectos"];

/**
 * Redirección rápida según si hay cookie de sesión.
 * La sesión se verifica de verdad en cada página y acción del servidor.
 */
export async function proxy(request: NextRequest) {
  const hasSession = Boolean(getSessionCookie(request));
  const path = request.nextUrl.pathname;

  if (!hasSession && PROTECTED.some((p) => path === p || path.startsWith(`${p}/`))) {
    const login = request.nextUrl.clone();
    login.pathname = "/entrar";
    login.search = `?next=${encodeURIComponent(path)}`;
    return NextResponse.redirect(login);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/proyectos/:path*"],
};
