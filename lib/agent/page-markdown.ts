import { siteConfig } from "@/lib/site-config";
import { services } from "@/content/services";
import { pricingPlans, pricingAddOn, formatPrice } from "@/content/offres";
import { faqItems } from "@/content/faq";
import { methodSteps } from "@/content/methode";
import { getPublishedProjects } from "@/lib/db/projects";
import { articlePublieParSlug, listerArticlesPublies } from "@/lib/db/blog";
import { dateLisible } from "@/lib/db/blog-types";

/**
 * Représentation Markdown des pages publiques, pour les agents.
 *
 * Un agent qui lit la page d'accueil en HTML télécharge le balisage, le
 * CSS en ligne et les scripts pour en extraire quelques phrases. La même
 * information en Markdown tient dans une fraction des jetons.
 *
 * Le contenu vient des mêmes modules que les pages : il ne peut pas
 * décrire une offre que le site n'affiche plus.
 */

const u = siteConfig.url;

function entete(titre: string, chemin: string) {
  return [
    `# ${titre}`,
    "",
    `Source : ${u}${chemin}`,
    `Agence : ${siteConfig.name}, production vidéo à Abidjan, Côte d'Ivoire.`,
    "",
  ];
}

function blocTarifs() {
  return [
    "## Forfaits",
    "",
    ...pricingPlans.flatMap((p) => [
      `### ${p.name} — ${formatPrice(p.price)}`,
      "",
      `${p.subtitle}. ${p.audience}`,
      "",
      ...p.features.map((f) => `- ${f}`),
      "",
      `Demander ce forfait : ${u}/contact?forfait=${p.slug}`,
      "",
    ]),
    `### ${pricingAddOn.name} — ${pricingAddOn.note}`,
    "",
    pricingAddOn.description,
    "",
  ];
}

function blocPrestations() {
  return [
    "## Prestations",
    "",
    ...services.flatMap((s) => [
      `### ${s.name}`,
      "",
      s.description,
      "",
      `Détail : ${u}/services/${s.slug}`,
      "",
    ]),
  ];
}

function blocFaq() {
  return [
    "## Questions fréquentes",
    "",
    ...faqItems.flatMap((f) => [`### ${f.question}`, "", f.answer, ""]),
  ];
}

function blocContact() {
  return [
    "## Contact",
    "",
    `- Email : ${siteConfig.email}`,
    `- Téléphone : ${siteConfig.phone}`,
    `- Formulaire : ${u}/contact`,
    "",
    "Le formulaire demande : nom, email, téléphone, type de prestation,",
    "forfait choisi, délai souhaité et description du projet.",
    "",
  ];
}

/**
 * Markdown de la page demandée, ou `null` si le chemin n'en a pas.
 *
 * Renvoyer `null` plutôt qu'une page vide laisse l'appelant servir le
 * HTML : un agent obtient toujours une réponse utile.
 */
export async function pageMarkdown(chemin: string): Promise<string | null> {
  const c = chemin.replace(/\/+$/, "") || "/";

  if (c === "/") {
    const { video } = await getPublishedProjects();
    return [
      ...entete("ZahDigit — Des vidéos qui font vendre", "/"),
      siteConfig.description,
      "",
      "Formats livrés : 9:16 vertical, 1:1 carré, 16:9 horizontal.",
      "Premier tarif : " + formatPrice(pricingPlans[0].price) + ".",
      "Livraison : prête à diffuser.",
      "",
      ...blocPrestations(),
      ...blocTarifs(),
      ...(video.length
        ? [
            "## Réalisations vidéo",
            "",
            ...video.map((p) => `- [${p.name}](${u}/realisations/${p.slug}) : ${p.description}`),
            "",
          ]
        : []),
      ...blocFaq(),
      ...blocContact(),
    ].join("\n");
  }

  if (c === "/blog") {
    const articles = await listerArticlesPublies(50);
    return [
      ...entete("Blog", "/blog"),
      "Retours d'expérience sur la production vidéo publicitaire et l'UGC en Côte d'Ivoire.",
      "",
      ...(articles.length
        ? [
            "## Articles",
            "",
            ...articles.flatMap((a) => [
              `### [${a.title}](${u}/blog/${a.slug})`,
              "",
              `${a.category}${a.publishedAt ? ` · ${dateLisible(a.publishedAt)}` : ""}`,
              "",
              a.excerpt,
              "",
            ]),
          ]
        : ["Aucun article publié pour le moment.", ""]),
      ...blocContact(),
    ].join("\n");
  }

  /**
   * Article de blog.
   *
   * Le corps est déjà rédigé en Markdown : le servir tel quel évite
   * l'aller-retour Markdown → HTML → Markdown, qui perdrait de la
   * fidélité à chaque conversion.
   */
  const correspondanceArticle = /^\/blog\/([a-z0-9-]+)$/.exec(c);
  if (correspondanceArticle) {
    const article = await articlePublieParSlug(correspondanceArticle[1]);
    if (!article) return null;

    return [
      ...entete(article.title, `/blog/${article.slug}`),
      `${article.category} · ${article.author}${article.publishedAt ? ` · ${dateLisible(article.publishedAt)}` : ""}`,
      "",
      `> ${article.excerpt}`,
      "",
      article.content.trim(),
      "",
      "---",
      "",
      ...blocContact(),
    ].join("\n");
  }

  if (c === "/tarifs") {
    return [
      ...entete("Tarifs et forfaits", "/tarifs"),
      "Les scripts, le montage et les sous-titres sont compris dans chaque forfait.",
      "",
      ...blocTarifs(),
      "## Déroulé d'une commande",
      "",
      ...methodSteps.map((e) => `${e.number}. **${e.title}** — ${e.items.join(", ")}. Livrable : ${e.deliverable}.`),
      "",
      ...blocContact(),
    ].join("\n");
  }

  if (c === "/faq") {
    return [
      ...entete("Questions fréquentes", "/faq"),
      "## Questions fréquentes",
      "",
      ...faqItems.flatMap((f) => [`### ${f.question}`, "", f.answer, ""]),
      ...blocContact(),
    ].join("\n");
  }

  if (c === "/realisations") {
    const { video, digital } = await getPublishedProjects();
    return [
      ...entete("Réalisations", "/realisations"),
      ...[...video, ...digital].flatMap((p) => [
        `## ${p.name}`,
        "",
        `${p.category} · format ${p.aspect}`,
        "",
        p.description,
        "",
        `Fiche : ${u}/realisations/${p.slug}`,
        "",
      ]),
      ...blocContact(),
    ].join("\n");
  }

  if (c === "/a-propos") {
    return [
      ...entete("À propos", "/a-propos"),
      "Agence de production de publicités et de contenus UGC pour les marques ivoiriennes.",
      "De l'écriture du script à la livraison des formats, avec un objectif commercial défini dès le départ.",
      "",
      "## Déroulé d'une production",
      "",
      ...methodSteps.map((e) => `${e.number}. **${e.title}** — ${e.items.join(", ")}. Livrable : ${e.deliverable}.`),
      "",
      ...blocContact(),
    ].join("\n");
  }

  if (c === "/contact") {
    return [
      ...entete("Contact", "/contact"),
      "Décrivez votre projet pour obtenir un devis.",
      "",
      ...blocContact(),
      "## Forfaits sélectionnables",
      "",
      ...pricingPlans.map(
        (p) => `- ${p.name} (${formatPrice(p.price)}) : ${u}/contact?forfait=${p.slug}`,
      ),
      "- Je ne sais pas encore",
      "",
    ].join("\n");
  }

  return null;
}
