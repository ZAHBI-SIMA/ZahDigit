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
  aspect: "9:16" | "16:9";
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
      "Plateforme digitale destinée à faciliter la gestion et la communication dans l'environnement scolaire.",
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
