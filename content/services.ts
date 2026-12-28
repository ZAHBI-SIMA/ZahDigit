export type Service = {
  slug: string;
  name: string;
  /** Format dominant de livraison, affiché comme repère visuel sur les cartes */
  format: "9:16" | "16:9" | "Multi-format";
  /** Accroche courte, orientée bénéfice client */
  tagline: string;
  description: string;
  items: string[];
  /** Métier secondaire : affiché plus bas, sans mise en avant */
  secondary?: boolean;
};

export const services: Service[] = [
  {
    slug: "publicite-video",
    name: "Publicité vidéo",
    format: "Multi-format",
    tagline: "Un film qui vend, pas qui décore.",
    description:
      "Spots publicitaires conçus de A à Z : angle marketing, script, création des scènes, voix off et montage, livrés aux formats de vos plateformes de diffusion.",
    items: [
      "Concept publicitaire",
      "Script et accroche",
      "Création de scènes",
      "Voix off",
      "Montage & sous-titres",
      "Déclinaisons par plateforme",
    ],
  },
  {
    slug: "ugc",
    name: "Contenu UGC",
    format: "9:16",
    tagline: "Le ton d'un client, la rigueur d'une agence.",
    description:
      "Vidéos au format créateur, pensées pour TikTok, Reels et les campagnes publicitaires qui ont besoin de ne pas ressembler à une publicité.",
    items: [
      "Scripts orientés conversion",
      "Format vertical natif",
      "Voix off",
      "Montage rythmé",
      "Sous-titres intégrés",
      "Variantes d'accroches pour A/B testing",
    ],
  },
  {
    slug: "contenu-reseaux-sociaux",
    name: "Contenu réseaux sociaux",
    format: "9:16",
    tagline: "Alimenter vos réseaux sans rupture.",
    description:
      "Production en série de formats courts pour nourrir vos comptes chaque mois, avec un rythme de publication tenable et un coût maîtrisé.",
    items: [
      "Production en série",
      "Formats courts",
      "Habillage graphique",
      "Sous-titrage",
      "Calendrier de publication",
    ],
  },
  {
    slug: "motion-design",
    name: "Motion design",
    format: "Multi-format",
    tagline: "Donner du mouvement à votre identité.",
    description:
      "Animation graphique, habillage et contenus animés pour expliquer une offre, rythmer une vidéo et renforcer la reconnaissance de votre marque.",
    items: [
      "Habillage vidéo",
      "Animation de logo",
      "Vidéo explicative",
      "Infographie animée",
      "Génériques & transitions",
    ],
  },
  {
    slug: "solutions-digitales",
    name: "Solutions digitales",
    format: "Multi-format",
    tagline: "Le support technique de vos campagnes.",
    description:
      "Sites web, landing pages et applications pour accueillir le trafic généré par vos vidéos et transformer les vues en clients.",
    items: [
      "Landing pages de campagne",
      "Sites web",
      "Applications web & mobiles",
      "UI/UX design",
      "Suivi des conversions",
    ],
    secondary: true,
  },
];

/** Offres vidéo, mises en avant sur l'accueil */
export const primaryServices = services.filter((service) => !service.secondary);

export function getServiceBySlug(slug: string) {
  return services.find((service) => service.slug === slug);
}
