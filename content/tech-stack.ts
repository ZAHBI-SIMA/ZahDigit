export type TechStackGroup = {
  label: string;
  items: string[];
};

/**
 * Ce que l'agence livre concrètement, et non le matériel utilisé.
 *
 * Un annonceur n'achète pas un boîtier ni un logiciel : il achète des
 * fichiers publiables. Ces listes sont aussi vérifiables, là où un
 * inventaire de matériel se périme et se contredit au premier devis.
 */
export const techStack: TechStackGroup[] = [
  {
    label: "Formats",
    items: ["9:16 vertical", "1:1 carré", "16:9 horizontal", "4:5 feed"],
  },
  {
    label: "Finitions",
    items: ["Montage", "Étalonnage", "Sous-titres incrustés", "Voix off"],
  },
  {
    label: "Habillage",
    items: ["Motion design", "Logo animé", "Packshot produit"],
  },
  {
    label: "Diffusion",
    items: ["TikTok", "Instagram", "Facebook", "YouTube", "WhatsApp"],
  },
  {
    label: "Livraison",
    items: ["MP4 haute définition", "Versions légères", "Fichiers sources"],
  },
];
