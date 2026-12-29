import { pricingPlans } from "./offres";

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

/**
 * Forfaits proposés dans le formulaire, repris de la page Tarifs.
 *
 * `z.enum` exige un tuple littéral, cette liste est donc écrite à la
 * main plutôt que dérivée de `pricingPlans`. Le contrôle plus bas
 * signale bruyamment toute divergence pendant le développement.
 *
 * La dernière entrée existe parce qu'un prospect qui hésite encore ne
 * doit pas être bloqué par un champ obligatoire : le faire choisir au
 * hasard fausserait la demande, l'empêcher de l'envoyer la perdrait.
 */
export const planOptions = [
  "Starter",
  "Growth",
  "Premium",
  "Je ne sais pas encore",
] as const;

if (process.env.NODE_ENV !== "production") {
  const noms: readonly string[] = planOptions;
  const absents = pricingPlans
    .map((plan) => plan.name)
    .filter((nom) => !noms.includes(nom));
  if (absents.length > 0) {
    console.error(
      "[contact-options] Forfaits absents de planOptions :",
      absents.join(", "),
      "— le formulaire ne les proposera pas.",
    );
  }
}
