import { siteConfig } from "@/lib/site-config";
import { services, type Service } from "@/content/services";
import { pricingPlans, formatPrice } from "@/content/offres";
import { faqItems } from "@/content/faq";
import type { Project } from "@/content/realisations";

/**
 * Générateurs de données structurées schema.org.
 *
 * Centralisés ici pour deux raisons : les pages n'ont qu'un objet à
 * poser, et les valeurs viennent des mêmes modules que l'affichage —
 * un prix annoncé à Google ne peut donc pas différer du prix affiché.
 *
 * Règle tenue partout : aucune donnée inventée. Pas de note moyenne,
 * pas d'avis, pas de coordonnées GPS, pas d'effectif. Un balisage qui
 * annonce ce que la page ne montre pas expose à une pénalité.
 */

const u = siteConfig.url;

/** Identifiants stables, pour que les blocs se référencent entre eux. */
export const ID_ORGANISATION = `${u}/#organisation`;
export const ID_SITE = `${u}/#site`;

/**
 * `ProfessionalService` plutôt que `Organization` seul : sous-type de
 * LocalBusiness, il porte la zone desservie et le catalogue, ce que la
 * recherche locale exploite.
 */
export function organisationJsonLd(sameAs: string[] = []) {
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": ID_ORGANISATION,
    name: siteConfig.name,
    url: u,
    logo: `${u}/logo_zahdigit_trimmed.png`,
    image: `${u}${siteConfig.ogImage}`,
    description: siteConfig.description,
    email: siteConfig.email,
    telephone: siteConfig.phoneHref,
    priceRange: `${formatPrice(pricingPlans[0].price)} – ${formatPrice(
      pricingPlans[pricingPlans.length - 1].price,
    )}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Abidjan",
      addressCountry: "CI",
    },
    areaServed: [
      { "@type": "Country", name: "Côte d'Ivoire" },
      { "@type": "City", name: "Abidjan" },
    ],
    knowsLanguage: ["fr"],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "sales",
      email: siteConfig.email,
      telephone: siteConfig.phoneHref,
      availableLanguage: ["fr"],
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Forfaits de production vidéo",
      itemListElement: pricingPlans.map((plan) => ({
        "@type": "Offer",
        name: plan.name,
        description: `${plan.subtitle}. ${plan.audience}`,
        price: plan.price,
        priceCurrency: "XOF",
        url: `${u}/contact?forfait=${plan.slug}`,
        availability: "https://schema.org/InStock",
        itemOffered: {
          "@type": "Service",
          name: `${plan.name} — production vidéo`,
          description: plan.features.join(", "),
        },
      })),
    },
    // Rempli seulement si des profils réels sont fournis : un sameAs
    // vers un compte inexistant dessert la vérification d'identité
    // qu'il est censé permettre.
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

export function siteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": ID_SITE,
    url: u,
    name: siteConfig.name,
    description: siteConfig.description,
    inLanguage: "fr-FR",
    publisher: { "@id": ID_ORGANISATION },
  };
}

export function faqJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${u}/#faq`,
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function serviceJsonLd(service: Service) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${u}/services/${service.slug}#service`,
    name: service.name,
    description: service.description,
    url: `${u}/services/${service.slug}`,
    serviceType: service.name,
    provider: { "@id": ID_ORGANISATION },
    areaServed: { "@type": "Country", name: "Côte d'Ivoire" },
    ...(service.items.length > 0
      ? {
          hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: `Livrables — ${service.name}`,
            itemListElement: service.items.map((livrable: string) => ({
              "@type": "Offer",
              itemOffered: { "@type": "Service", name: livrable },
            })),
          },
        }
      : {}),
  };
}

/** Catalogue complet des prestations, pour la page /services. */
export function catalogueServicesJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${u}/services#liste`,
    name: "Prestations de ZahDigit",
    itemListElement: services.map((service, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${u}/services/${service.slug}`,
      name: service.name,
    })),
  };
}

/**
 * `VideoObject` pour une réalisation vidéo.
 *
 * `uploadDate` et `thumbnailUrl` sont requis par Google : sans eux le
 * balisage est ignoré. On ne produit donc rien quand la donnée manque,
 * plutôt qu'un objet incomplet.
 */
export function videoJsonLd(projet: Project): object | null {
  if (!projet.videoUrl || !projet.coverImage) return null;
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    "@id": `${u}/realisations/${projet.slug}#video`,
    name: projet.name,
    description: projet.description,
    thumbnailUrl: projet.coverImage.startsWith("http")
      ? projet.coverImage
      : `${u}${projet.coverImage}`,
    contentUrl: projet.videoUrl.startsWith("http")
      ? projet.videoUrl
      : `${u}${projet.videoUrl}`,
    uploadDate: projet.year ? `${projet.year}-01-01` : undefined,
    creator: { "@id": ID_ORGANISATION },
    inLanguage: "fr-FR",
  };
}

export function filAriane(elements: { nom: string; chemin: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: elements.map((e, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: e.nom,
      item: `${u}${e.chemin}`,
    })),
  };
}

/**
 * Balisage d'un article de blog.
 *
 * `BlogPosting` plutôt que le `Article` générique : Google traite les
 * deux, mais le premier dit en plus que le contenu appartient à un
 * blog, ce qui vaut pour le regroupement des résultats.
 *
 * `author` et `publisher` pointent sur la même organisation par son
 * identifiant plutôt que de la redécrire : un graphe qui décrit deux
 * fois la même entité laisse le moteur deviner si c'est bien la même.
 */
export function articleJsonLd(article: {
  slug: string;
  title: string;
  excerpt: string;
  coverImage: string | null;
  author: string;
  publishedAt: string | null;
  updatedAt: string;
}) {
  const url = `${siteConfig.url}/blog/${article.slug}`;

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": url,
    headline: article.title,
    description: article.excerpt,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    ...(article.coverImage ? { image: article.coverImage } : {}),
    ...(article.publishedAt ? { datePublished: article.publishedAt } : {}),
    dateModified: article.updatedAt,
    author: { "@type": "Organization", "@id": ID_ORGANISATION, name: article.author },
    publisher: { "@id": ID_ORGANISATION },
    inLanguage: "fr-CI",
    isPartOf: {
      "@type": "Blog",
      "@id": `${siteConfig.url}/blog`,
      name: `Blog ${siteConfig.name}`,
    },
  };
}
