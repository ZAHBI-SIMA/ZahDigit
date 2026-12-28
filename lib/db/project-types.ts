/**
 * Types et helpers des réalisations, sans aucune dépendance serveur.
 *
 * Ce module est importable depuis un composant client. Les fonctions qui
 * parlent à la base vivent dans `lib/db/projects.ts`, qui tire `pg` et
 * `supabase-js` : les importer depuis le navigateur ferait échouer la
 * compilation.
 */

export const PROJECT_ASPECTS = ["16:9", "9:16", "1:1"] as const;
export type ProjectAspect = (typeof PROJECT_ASPECTS)[number];

export function isProjectAspect(value: string): value is ProjectAspect {
  return (PROJECT_ASPECTS as readonly string[]).includes(value);
}

export const ASPECT_LABELS: Record<ProjectAspect, string> = {
  "16:9": "Horizontal — publicité, film de marque",
  "9:16": "Vertical — UGC, Reels, TikTok",
  "1:1": "Carré — fil Instagram, Facebook",
};

export type AdminProject = {
  id: number;
  slug: string;
  name: string;
  category: string;
  description: string;
  aspect: ProjectAspect;
  platform: string | null;
  client: string | null;
  year: number | null;
  sector: string | null;
  duration: string | null;
  projectType: string | null;
  videoUrl: string | null;
  coverImage: string | null;
  liveUrl: string | null;
  problem: string | null;
  solution: string | null;
  secondary: boolean;
  published: boolean;
  sortOrder: number;
};

/** Champs saisissables : l'identifiant est attribué par la base. */
export type ProjectInput = Omit<AdminProject, "id">;

/**
 * Transforme un titre en identifiant d'URL.
 *
 * Les accents sont décomposés puis leurs diacritiques retirés, pour que
 * « Référencement » devienne « referencement » et non « rfrencement » :
 * une simple suppression des caractères non ASCII mangerait la lettre.
 */
export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Message d'erreur si la saisie est invalide, `null` si elle est correcte. */
export function validateProject(input: ProjectInput): string | null {
  if (!input.name.trim()) return "Le nom du projet est obligatoire.";
  if (!input.slug.trim()) return "L'identifiant d'URL est obligatoire.";
  if (!/^[a-z0-9-]+$/.test(input.slug)) {
    return "L'identifiant d'URL ne peut contenir que des minuscules, des chiffres et des tirets.";
  }
  if (!input.category.trim()) return "La catégorie est obligatoire.";
  if (!input.description.trim()) return "La description est obligatoire.";
  if (input.year !== null && (input.year < 2000 || input.year > 2100)) {
    return "L'année doit être comprise entre 2000 et 2100.";
  }
  // Publier une réalisation sans rien à montrer laisserait une fiche vide.
  if (input.published && !input.videoUrl && !input.coverImage && !input.liveUrl) {
    return "Une réalisation publiée doit avoir au moins une vidéo, une image de couverture ou un lien.";
  }
  return null;
}
