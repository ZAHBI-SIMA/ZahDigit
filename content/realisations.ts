/** Formats livrés : vertical pour les réseaux, carré pour les fils, horizontal pour la publicité. */
export type ProjectAspect = "9:16" | "16:9" | "1:1";

/**
 * Ratio CSS correspondant à un format.
 *
 * Point unique de conversion : un `switch` exhaustif plutôt que des
 * comparaisons « si vertical, sinon horizontal » dispersées, qui
 * afficheraient un carré dans un cadre 16:9 sans la moindre erreur.
 * Ajouter un format ici fait échouer la compilation partout où il
 * manque, au lieu de produire un rendu faux.
 */
export function aspectRatioCss(aspect: ProjectAspect): string {
  switch (aspect) {
    case "9:16":
      return "9 / 16";
    case "1:1":
      return "1 / 1";
    case "16:9":
      return "16 / 9";
  }
}

export type ProjectResult = {
  label: string;
  value: string;
};

export type Project = {
  slug: string;
  name: string;
  category: string;
  description: string;
  /** Ratio de la vignette : vertical pour l'UGC et les réseaux, horizontal pour la publicité */
  aspect: ProjectAspect;
  /** Plateforme de diffusion principale, affichée sur la vignette */
  platform?: string;
  client?: string;
  year?: number;
  /** Secteur d'activité du client */
  sector?: string;
  /** Durée du film livré, ou durée de la mission */
  duration?: string;
  /** Nature du projet : spot publicitaire, UGC, film de marque… */
  projectType?: string;
  /** Outils et techniques mobilisés */
  technologies?: string[];
  /** Parti pris de direction artistique */
  uxui?: string;
  /** Lien de la vidéo en ligne (YouTube, Vimeo, TikTok…) */
  videoUrl?: string;
  /** Image de couverture dans public/ */
  coverImage?: string;
  /** URL du site, pour les projets digitaux */
  liveUrl?: string;
  /** Projet digital : affiché à part, sans mise en avant */
  secondary?: boolean;
  problem?: string;
  objectives?: string[];
  solution?: string;
  features?: string[];
  /** KPI réels uniquement — ne jamais inventer de chiffre. */
  results?: ProjectResult[];
  gallery?: string[];
};

/**
 * Productions vidéo. À remplir au fur et à mesure des tournages :
 * renseigner `videoUrl` et `coverImage` pour qu'un projet s'affiche.
 * Volontairement vide tant qu'aucune vidéo réelle n'est disponible —
 * mieux vaut une section assumée qu'un portfolio factice.
 */
export const videoProjects: Project[] = [];

/** Projets digitaux, conservés comme compétence complémentaire */
export const digitalProjects: Project[] = [
  {
    slug: "myclasslink",
    name: "MyClassLink",
    category: "EdTech / Web App",
    aspect: "16:9",
    description:
      "Plateforme digitale conçue pour les établissements scolaires ivoiriens : gestion des classes, suivi des élèves et communication entre enseignants et familles.",
    coverImage: "/MyClassLink.png",
    liveUrl: "https://myclasslink.cloud/",
    secondary: true,
  },
  {
    slug: "sim-assurances",
    name: "SIM Assurances",
    category: "Assurance / Site web",
    aspect: "16:9",
    description:
      "Site web de la Société Ivoirienne de Micro-Assurances, présentant ses solutions d'assurance et permettant l'obtention d'un devis en ligne.",
    coverImage: "/Mysimas.png",
    liveUrl: "https://mysimassurances.com/",
    gallery: ["/sira.png"],
    secondary: true,
  },
];

export const projects: Project[] = [...videoProjects, ...digitalProjects];

export function getProjectBySlug(slug: string) {
  return projects.find((project) => project.slug === slug);
}
