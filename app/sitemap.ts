import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";
import { services } from "@/content/services";
import { getPublishedProjects } from "@/lib/db/projects";
import { listerArticlesPublies } from "@/lib/db/blog";

/**
 * Plan du site.
 *
 * Il lit les réalisations par getPublishedProjects, et non le seul
 * fichier content/realisations.ts : une réalisation publiée depuis
 * l'admin existe en base, et le sitemap l'ignorait jusqu'ici. Une page
 * absente du plan n'est pas invisible pour autant, mais elle attend que
 * le moteur la découvre par un lien — ce qui prend bien plus longtemps.
 *
 * La fonction retombe sur le fichier quand la base est hors de portée,
 * donc le plan reste complet même sans Supabase.
 */
const staticRoutes = [
  "",
  "/faq",
  "/blog",
  "/realisations",
  "/tarifs",
  "/a-propos",
  "/contact",
  "/mentions-legales",
  "/politique-confidentialite",
];

/** Les pages légales n'ont pas à concurrencer les pages commerciales. */
const prioriteBasse = new Set(["/mentions-legales", "/politique-confidentialite"]);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Les deux lectures sont indépendantes : les lancer ensemble évite
  // d'attendre la première pour commencer la seconde.
  const [{ video, digital }, articles] = await Promise.all([
    getPublishedProjects(),
    listerArticlesPublies(500),
  ]);

  const serviceRoutes = services.map((s) => `/services/${s.slug}`);
  const projectRoutes = [...video, ...digital].map(
    (p) => `/realisations/${p.slug}`,
  );

  // Un doublon dans le plan n'est pas une erreur pour un moteur, mais il
  // signale un plan construit sans regarder ce qu'il contient.
  const articleRoutes = articles.map((a) => `/blog/${a.slug}`);

  const routes = Array.from(
    new Set([...staticRoutes, ...serviceRoutes, ...projectRoutes, ...articleRoutes]),
  );

  return routes.map((route) => ({
    url: `${siteConfig.url}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : prioriteBasse.has(route) ? 0.3 : 0.7,
  }));
}
