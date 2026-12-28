import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Redirection rapide des visiteurs non connectés vers la page de connexion.
 *
 * Fichier `proxy.ts` et non `middleware.ts` : la convention middleware est
 * dépréciée depuis Next.js 16 et renommée en proxy.
 *
 * Ce code ne VÉRIFIE pas la session, il constate seulement l'absence du
 * cookie. Deux raisons :
 *
 * 1. La documentation précise que le proxy peut être déployé sur un CDN et
 *    ne doit pas dépendre de modules partagés — `node:crypto`, nécessaire à
 *    la vérification de la signature, n'y est pas garanti.
 * 2. Un cookie présent mais falsifié passerait donc ici. C'est sans
 *    conséquence : la vraie barrière est `requireAdmin()` dans
 *    lib/auth/admin.ts, appelée par chaque page et chaque action du
 *    back-office, et qui, elle, vérifie la signature HMAC.
 *
 * La constante est recopiée plutôt qu'importée de lib/auth/session.ts, pour
 * ne pas entraîner tout ce module (et ses dépendances Node) dans le proxy.
 */
const SESSION_COOKIE = "zd_admin_session";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // La page de connexion doit évidemment rester joignable sans session.
  if (pathname === "/admin/login") {
    return NextResponse.next();
  }

  if (!request.cookies.has(SESSION_COOKIE)) {
    const url = new URL("/admin/login", request.url);
    // Mémorise la page demandée pour y revenir après la connexion.
    url.searchParams.set("suivant", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: "/admin/:path*",
};
