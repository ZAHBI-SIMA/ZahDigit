import { outilsLecture } from "@/lib/agent/outils";
import { siteConfig } from "@/lib/site-config";

/**
 * Carte de serveur MCP (SEP-1649).
 *
 * Elle décrit le serveur réellement servi par /api/mcp. Publier une
 * carte sans serveur derrière reviendrait à annoncer une capacité
 * inexistante : un agent la lirait, tenterait l'appel, et échouerait.
 *
 * La liste des outils est dérivée du même module que le serveur : la
 * carte ne peut pas annoncer un outil absent, ni en omettre un.
 */
export function GET() {
  const carte = {
    name: "zahdigit",
    title: "ZahDigit — production vidéo à Abidjan",
    version: "1.0.0",
    description:
      "Prestations, forfaits et questions fréquentes de ZahDigit, agence de production de publicités et de contenus UGC en Côte d'Ivoire. Outils en lecture seule.",
    websiteUrl: siteConfig.url,
    endpoint: `${siteConfig.url}/api/mcp`,
    transport: "streamable-http",
    protocolVersion: "2025-06-18",
    capabilities: { tools: { listChanged: false } },
    tools: outilsLecture.map((outil) => ({
      name: outil.name,
      description: outil.description,
    })),
    // Aucune authentification : tous les outils ne lisent que des
    // informations déjà publiées sur le site.
    authentication: { type: "none" },
    contact: { email: siteConfig.email, url: `${siteConfig.url}/contact` },
    documentation: `${siteConfig.url}/llms.txt`,
  };

  return Response.json(carte, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
