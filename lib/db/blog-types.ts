/**
 * Formes manipulées par le blog, côté application.
 *
 * Séparées de lib/db/blog.ts, qui importe le client Supabase et donc la
 * clé service_role : un composant client peut importer ces types sans
 * risquer d'entraîner la clé dans le paquet envoyé au navigateur.
 */

export type BlogPost = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  /** Markdown. Converti par lib/blog/markdown.ts au moment du rendu. */
  content: string;
  coverImage: string | null;
  coverAlt: string | null;
  author: string;
  category: string;
  published: boolean;
  /** ISO 8601, ou null tant que l'article n'a jamais été publié. */
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type BlogPostInput = {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  coverImage: string | null;
  coverAlt: string | null;
  author: string;
  category: string;
  published: boolean;
  publishedAt: string | null;
};

/**
 * Commentaire tel que le public le voit.
 *
 * Ni l'adresse email ni l'empreinte d'adresse IP n'y figurent : ce sont
 * des données de modération. Les omettre du type rend impossible de les
 * afficher par inadvertance — le compilateur refuserait.
 */
export type PublicComment = {
  id: number;
  authorName: string;
  body: string;
  createdAt: string;
};

/** Commentaire vu par l'administrateur, pour la modération. */
export type AdminComment = PublicComment & {
  postId: number;
  postTitle: string;
  postSlug: string;
  authorEmail: string;
  approved: boolean;
};

export type CommentInput = {
  postId: number;
  authorName: string;
  authorEmail: string;
  body: string;
  ipHash: string | null;
};

/**
 * Normalise un titre en identifiant d'URL.
 *
 * La décomposition Unicode sépare les lettres de leurs accents, que la
 * plage \u0300-\u036f retire ensuite : « Référencement » devient
 * « referencement » plutôt que « r-f-rencement ».
 */
export function slugifier(texte: string): string {
  return texte
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Date lisible en français : « 30 décembre 2026 ». */
export function dateLisible(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
