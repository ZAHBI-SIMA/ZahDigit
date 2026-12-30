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

/**
 * Pages qui possèdent une version Markdown (voir lib/agent/page-markdown).
 * Liste explicite plutôt qu'un filtre large : le proxy ne s'exécute que
 * là où il a quelque chose à faire.
 */
const PAGES_NEGOCIABLES = new Set([
  "/",
  "/faq",
  "/blog",
  "/realisations",
  "/tarifs",
  "/a-propos",
  "/contact",
]);

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Négociation de contenu : un agent qui demande explicitement du
  // Markdown reçoit la version Markdown. Les navigateurs n'envoient
  // jamais ce type dans Accept, le test est donc sans effet sur eux.
  // Un article ne peut pas figurer dans une liste figée : son adresse
  // dépend de ce qui est publié. Le motif reconnaît la forme, la route
  // /md renvoie 404 si l'article n'existe pas ou reste en brouillon.
  const estArticle = /^\/blog\/[a-z0-9-]+$/.test(pathname);

  if (PAGES_NEGOCIABLES.has(pathname) || estArticle) {
    const accept = request.headers.get("accept") ?? "";
    const versionMarkdown = `/md${pathname === "/" ? "" : pathname}`;

    if (accept.includes("text/markdown")) {
      const url = request.nextUrl.clone();
      url.pathname = versionMarkdown;
      const reponse = NextResponse.rewrite(url);
      reponse.headers.set("Vary", "Accept");
      // Next impose son propre `Vary` sur les réponses HTML, où `Accept`
      // n'apparaît donc pas : un CDN pourrait servir ce Markdown à un
      // navigateur venu ensuite sur la même URL. On retire simplement
      // cette réponse des caches partagés. Le trafic agent est faible,
      // et la voie fiable reste l'adresse /md annoncée par l'en-tête
      // Link, qui ne souffre d'aucune ambiguïté.
      reponse.headers.set("Cache-Control", "private, no-store");
      return reponse;
    }

    // Annonce les ressources destinées aux agents (RFC 8288). Un agent
    // qui ne lit que les en-têtes apprend ainsi qu'une version Markdown
    // existe, sans avoir à télécharger le HTML pour la deviner.
    const reponse = NextResponse.next();
    reponse.headers.set(
      "Link",
      [
        `<${versionMarkdown}>; rel="alternate"; type="text/markdown"`,
        '</llms.txt>; rel="alternate"; type="text/plain"; title="llms.txt"',
      ].join(", "),
    );
    reponse.headers.set("Vary", "Accept");
    return reponse;
  }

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
  matcher: [
    "/admin/:path*",
    // Pages publiques négociables en Markdown.
    //
    // Cette liste et PAGES_NEGOCIABLES doivent rester d'accord : le
    // matcher décide si le proxy tourne, l'ensemble décide ce qu'il
    // fait. Un chemin ajouté au second seulement n'est jamais vu.
    "/",
    "/faq",
    "/blog",
    "/blog/:slug",
    "/realisations",
    "/tarifs",
    "/a-propos",
    "/contact",
  ],
};
