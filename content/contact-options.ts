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
 * Tranches calées sur les tarifs annoncés ailleurs sur le site
 * (35 000 FCFA d'entrée dans le hero, 180 000 FCFA en FAQ).
 *
 * Des tranches démarrant plus haut feraient croire au visiteur qu'il
 * s'est trompé d'agence, ou que le tarif affiché était un appât.
 */
export const budgetRanges = [
  "Moins de 100 000 FCFA",
  "100 000 – 250 000 FCFA",
  "250 000 – 500 000 FCFA",
  "500 000 – 1 000 000 FCFA",
  "Plus de 1 000 000 FCFA",
  "À définir",
] as const;
