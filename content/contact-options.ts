import { formatPrice, pricingPlans, type PricingPlan } from "./offres";

/**
 * Prestations proposées dans le formulaire.
 *
 * Alignées sur content/services.ts : un prospect doit retrouver ici le
 * nom exact de ce qu'il a lu sur la page Services.
 *
 * Le schéma de validation dérive de ce tableau (`z.enum`), donc le menu
 * affiché et le contrôle serveur ne peuvent pas diverger.
 */
export const projectTypes = [
  "Publicité vidéo",
  "Contenu UGC",
  "Contenu réseaux sociaux",
  "Motion design",
  "Solutions digitales",
  "Autre",
] as const;

/** Libellé d'un forfait dans le formulaire : « 35 000 FCFA — Starter ». */
export function planOptionLabel(plan: PricingPlan): string {
  return `${formatPrice(plan.price)} — ${plan.name}`;
}

/** Proposé à qui n'a pas encore arrêté son choix. */
export const PLAN_INDECIS = "Je ne sais pas encore";

/**
 * Forfaits proposés dans le formulaire, montant en tête.
 *
 * Dérivés de `pricingPlans` : les montants affichés ici ne peuvent pas
 * diverger de ceux de la page Tarifs. C'est pourquoi le schéma valide ce
 * champ par `refine` et non par `z.enum`, qui exigerait une liste écrite
 * à la main — donc à maintenir en double.
 *
 * La dernière entrée existe parce qu'un prospect qui hésite encore ne
 * doit pas être bloqué par un champ obligatoire : le faire choisir au
 * hasard fausserait la demande, l'empêcher de l'envoyer la perdrait.
 */
export const planOptions: string[] = [
  ...pricingPlans.map(planOptionLabel),
  PLAN_INDECIS,
];
