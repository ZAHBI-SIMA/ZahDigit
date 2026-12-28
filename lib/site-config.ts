export const siteConfig = {
  name: "ZahDigit",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.zahdigit.com",
  description:
    "Agence de production vidéo en Côte d'Ivoire : publicités, contenus UGC et vidéos de marque conçus pour vos campagnes, du script à la livraison multi-formats.",
  locale: "fr_FR",
  email: "contact@zahdigit.com",
  /** Affiché tel quel sur le site */
  phone: "07 05 92 09 96",
  /** Format international pour les liens tel: (Côte d'Ivoire, +225) */
  phoneHref: "+2250705920996",
  /** Souscription assurance SIM Assurances (redirection depuis l'accueil) */
  simAssurancesUrl: "https://mysimassurances.com/",
  ogImage: "/og-image.jpg",
  keywords: [
    "production vidéo Abidjan",
    "agence vidéo Côte d'Ivoire",
    "vidéo publicitaire Abidjan",
    "UGC Côte d'Ivoire",
    "créateur UGC Abidjan",
    "spot publicitaire Côte d'Ivoire",
    "film de marque Abidjan",
    "vidéo réseaux sociaux Abidjan",
    "motion design Côte d'Ivoire",
  ],
} as const;
