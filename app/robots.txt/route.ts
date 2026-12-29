import { siteConfig } from "@/lib/site-config";

/**
 * robots.txt écrit à la main plutôt que via `MetadataRoute.Robots`.
 *
 * L'API de Next ne permet pas d'émettre une directive hors de son
 * vocabulaire, or `Content-Signal` en est une : elle déclare les usages
 * autorisés du contenu, indépendamment de l'autorisation d'exploration.
 *
 * Les valeurs retenues suivent l'objectif du site :
 *   search=yes    être indexé et apparaître dans les résultats
 *   ai-input=yes  être lu et cité par un agent qui répond à une question
 *   ai-train=no   ne pas servir de données d'entraînement
 *
 * Ces trois lignes n'ont de valeur que déclarative : elles énoncent une
 * intention que les robots respectueux suivent, et n'empêchent
 * techniquement rien.
 */
export function GET() {
  const contenu = [
    "User-Agent: *",
    "Content-Signal: search=yes, ai-input=yes, ai-train=no",
    "Allow: /",
    "Disallow: /admin",
    "Disallow: /api/",
    "",
    `Sitemap: ${siteConfig.url}/sitemap.xml`,
    "",
    "# Résumé du site pour les agents :",
    `# ${siteConfig.url}/llms.txt`,
    "",
  ].join("\n");

  return new Response(contenu, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
