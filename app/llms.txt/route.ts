import { siteConfig } from "@/lib/site-config";
import { services } from "@/content/services";
import { listerArticlesPublies } from "@/lib/db/blog";
import { pricingPlans, pricingAddOn, formatPrice } from "@/content/offres";
import { faqItems } from "@/content/faq";
import { getPublishedProjects } from "@/lib/db/projects";

/**
 * llms.txt — résumé du site destiné aux agents et aux moteurs de réponse.
 *
 * Généré plutôt qu'écrit en dur : les tarifs, prestations et réalisations
 * viennent des mêmes sources que les pages. Un fichier statique aurait
 * annoncé d'anciens prix au premier changement de grille.
 *
 * Convention : https://llmstxt.org
 */
export const dynamic = "force-dynamic";

export async function GET() {
  // Deux lectures indépendantes : les lancer ensemble évite d'attendre
  // la première pour commencer la seconde.
  const [{ video, digital }, articles] = await Promise.all([
    getPublishedProjects(),
    listerArticlesPublies(20),
  ]);
  const u = siteConfig.url;

  const lignes = [
    `# ${siteConfig.name}`,
    "",
    `> ${siteConfig.description}`,
    "",
    "Agence basée à Abidjan, Côte d'Ivoire. Les contenus sont en français.",
    `Contact : ${siteConfig.email} · ${siteConfig.phone}`,
    "",
    "## Prestations",
    "",
    ...services.map(
      (s) => `- [${s.name}](${u}/services/${s.slug}) : ${s.description}`,
    ),
    "",
    "## Tarifs",
    "",
    ...pricingPlans.map(
      (p) =>
        `- **${p.name}** — ${formatPrice(p.price)} : ${p.subtitle}. ${p.audience} Comprend : ${p.features.join(", ")}.`,
    ),
    `- **${pricingAddOn.name}** — ${pricingAddOn.note} : ${pricingAddOn.description}`,
    "",
    `Grille complète : [${u}/tarifs](${u}/tarifs)`,
    "",
    "## Réalisations",
    "",
    ...[...video, ...digital].map(
      (p) => `- [${p.name}](${u}/realisations/${p.slug}) : ${p.description}`,
    ),
    "",
    ...(articles.length > 0
      ? [
          "## Blog",
          "",
          ...articles.map(
            (a) => `- [${a.title}](${u}/blog/${a.slug}) : ${a.excerpt}`,
          ),
          "",
        ]
      : []),
    "## Pages",
    "",
    `- [Accueil](${u}/)`,
    `- [Prestations](${u}/#prestations)`,
    `- [Réalisations](${u}/realisations)`,
    `- [Tarifs](${u}/tarifs)`,
    `- [Blog](${u}/blog)`,
    `- [FAQ](${u}/faq)`,
    `- [À propos](${u}/a-propos)`,
    `- [Contact](${u}/contact) — formulaire de demande de devis`,
    "",
    "## Questions fréquentes",
    "",
    ...faqItems.flatMap((f) => [`### ${f.question}`, "", f.answer, ""]),
    "## Notes",
    "",
    "- Un lien /contact?forfait=starter|growth|premium ouvre le formulaire avec le forfait déjà sélectionné.",
    "- Les demandes passent par le formulaire : aucun devis n'est émis automatiquement.",
    `- Mentions légales : ${u}/mentions-legales · Confidentialité : ${u}/politique-confidentialite`,
    "",
  ];

  return new Response(lignes.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
