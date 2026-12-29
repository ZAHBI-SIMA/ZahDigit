import { pageMarkdown } from "@/lib/agent/page-markdown";
import { siteConfig } from "@/lib/site-config";

/**
 * Sert la version Markdown d'une page publique.
 *
 * Joignable de deux façons :
 *   - directement : /md/tarifs
 *   - par négociation : GET /tarifs avec `Accept: text/markdown`,
 *     que le proxy réécrit vers cette route.
 *
 * Un chemin sans équivalent Markdown renvoie 404 plutôt qu'une page
 * vide : l'agent sait alors qu'il doit lire le HTML.
 */
export const dynamic = "force-dynamic";

export async function GET(
  _requete: Request,
  { params }: { params: Promise<{ chemin?: string[] }> },
) {
  const { chemin } = await params;
  const route = "/" + (chemin ?? []).join("/");

  const markdown = await pageMarkdown(route);
  if (markdown === null) {
    return new Response(
      `# 404\n\nAucune version Markdown pour ${route}.\n\nRésumé du site : ${siteConfig.url}/llms.txt\n`,
      { status: 404, headers: { "Content-Type": "text/markdown; charset=utf-8" } },
    );
  }

  return new Response(markdown, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      // Indique la page HTML équivalente, pour qu'un agent puisse y revenir.
      Link: `<${siteConfig.url}${route}>; rel="canonical"`,
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
      Vary: "Accept",
    },
  });
}
