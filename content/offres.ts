export type PricingPlan = {
  slug: string;
  name: string;
  subtitle: string;
  /** Montant en FCFA, formaté à l'affichage */
  price: number;
  audience: string;
  features: string[];
  /** Met la formule en avant visuellement */
  badge?: string;
};

export const pricingPlans: PricingPlan[] = [
  {
    slug: "starter",
    name: "Starter",
    subtitle: "Première campagne vidéo",
    price: 35000,
    audience:
      "Pour les petites marques qui veulent tester la vidéo publicitaire.",
    features: [
      "2 vidéos de 15 à 30 secondes",
      "2 concepts publicitaires",
      "Script et accroche marketing",
      "Format vertical 9:16",
      "Sous-titres et montage",
      "1 série de corrections raisonnables",
    ],
  },
  {
    slug: "growth",
    name: "Growth",
    subtitle: "Acquisition créative",
    price: 85000,
    audience:
      "Pour les marques qui veulent alimenter régulièrement leurs campagnes.",
    badge: "Offre recommandée",
    features: [
      "5 vidéos de 15 à 40 secondes",
      "5 angles publicitaires",
      "Scripts orientés conversion",
      "Création de scènes avec IA",
      "Voix off et sous-titres",
      "2 déclinaisons d'accroches",
      "1 série de corrections par vidéo",
    ],
  },
  {
    slug: "premium",
    name: "Premium",
    subtitle: "Content Factory",
    price: 180000,
    audience:
      "Pour les marques qui souhaitent industrialiser leur production créative.",
    badge: "Offre premium",
    features: [
      "10 vidéos publicitaires",
      "10 concepts créatifs",
      "Scripts et storytelling",
      "Variantes d'accroches",
      "Voix off et sous-titrage",
      "Déclinaisons pour plusieurs plateformes",
      "Reporting créatif mensuel",
    ],
  },
];

/** Prestation vendue séparément, hors formules */
export const pricingAddOn = {
  name: "Stratégie publicitaire",
  description:
    "Audit créatif, recommandations d'angles, plan de tests et analyse des performances.",
  note: "Devis séparé",
};

/** Formate un montant en FCFA avec séparateurs de milliers */
export function formatPrice(price: number) {
  return `${price.toLocaleString("fr-FR").replace(/\u202f|\u00a0/g, " ")} FCFA`;
}

/**
 * Nom du forfait correspondant à un slug d'URL, ou `null` si le slug est
 * inconnu.
 *
 * Sert à pré-remplir le formulaire quand le prospect arrive depuis un
 * bouton « Choisir … » (`/contact?forfait=growth`). Le slug transite par
 * l'URL, donc sa valeur vient du visiteur : elle est vérifiée contre la
 * liste réelle des forfaits plutôt que recopiée dans le champ.
 */
export function planNameFromSlug(slug: string | null): string | null {
  if (!slug) return null;
  return pricingPlans.find((plan) => plan.slug === slug)?.name ?? null;
}
