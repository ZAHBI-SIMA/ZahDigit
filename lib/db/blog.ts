import { createHash } from "node:crypto";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { BlogCommentRow, BlogPostRow } from "@/lib/supabase/types";
import type {
  AdminComment,
  BlogPost,
  BlogPostInput,
  CommentInput,
  PublicComment,
} from "@/lib/db/blog-types";

export * from "@/lib/db/blog-types";

/**
 * Articles et commentaires du blog.
 *
 * Ce module utilise la clé service_role, qui contourne entièrement RLS.
 * Il ne doit jamais être importé par un composant marqué « use client » :
 * la clé partirait dans le paquet du navigateur. Les types seuls vivent
 * dans blog-types.ts, importable de partout.
 *
 * Sans Supabase configuré, chaque lecture renvoie une liste vide et
 * chaque écriture échoue proprement : le site affiche un blog sans
 * article plutôt qu'une page en erreur.
 */

const COLONNES_ARTICLE =
  "id, slug, title, excerpt, content, cover_image, cover_alt, author, " +
  "category, published, published_at, created_at, updated_at";

function versArticle(row: BlogPostRow): BlogPost {
  return {
    id: Number(row.id),
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    content: row.content,
    coverImage: row.cover_image,
    coverAlt: row.cover_alt,
    author: row.author,
    category: row.category,
    published: row.published,
    publishedAt: row.published_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function versLigne(input: BlogPostInput) {
  return {
    slug: input.slug.trim(),
    title: input.title.trim(),
    excerpt: input.excerpt.trim(),
    content: input.content,
    cover_image: input.coverImage,
    cover_alt: input.coverAlt,
    author: input.author.trim(),
    category: input.category.trim(),
    published: input.published,
    published_at: input.publishedAt,
    updated_at: new Date().toISOString(),
  };
}

// ---------------------------------------------------------------- articles

/** Tous les articles, brouillons compris. `null` si la base est absente. */
export async function listerArticlesAdmin(): Promise<BlogPost[] | null> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("blog_posts")
    .select(COLONNES_ARTICLE)
    .order("published_at", { ascending: false, nullsFirst: true })
    .order("created_at", { ascending: false })
    .limit(500)
    .returns<BlogPostRow[]>();

  if (error) {
    console.error("[blog] lecture admin impossible :", error.message);
    return null;
  }
  return (data ?? []).map(versArticle);
}

/**
 * Articles visibles du public.
 *
 * Le filtre sur `published_at` écarte les articles datés du futur :
 * publier un brouillon pour une date à venir doit le garder invisible
 * jusque-là, sinon la date de publication ne serait qu'un ornement.
 */
export async function listerArticlesPublies(limite = 50): Promise<BlogPost[]> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("blog_posts")
    .select(COLONNES_ARTICLE)
    .eq("published", true)
    .lte("published_at", new Date().toISOString())
    .order("published_at", { ascending: false })
    .limit(limite)
    .returns<BlogPostRow[]>();

  if (error) {
    console.error("[blog] lecture publique impossible :", error.message);
    return [];
  }
  return (data ?? []).map(versArticle);
}

export async function articlePublieParSlug(
  slug: string,
): Promise<BlogPost | null> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("blog_posts")
    .select(COLONNES_ARTICLE)
    .eq("slug", slug)
    .eq("published", true)
    .lte("published_at", new Date().toISOString())
    .returns<BlogPostRow[]>()
    .maybeSingle();

  if (error || !data) return null;
  return versArticle(data);
}

/** Pour l'édition : renvoie l'article même s'il est en brouillon. */
export async function articleParId(id: number): Promise<BlogPost | null> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("blog_posts")
    .select(COLONNES_ARTICLE)
    .eq("id", id)
    .returns<BlogPostRow[]>()
    .maybeSingle();

  if (error || !data) return null;
  return versArticle(data);
}

export async function creerArticle(input: BlogPostInput): Promise<string | null> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return "Base de données non configurée.";

  const { error } = await supabase.from("blog_posts").insert(versLigne(input));
  if (!error) return null;

  // 23505 : violation d'unicité. Le slug est la seule contrainte unique
  // de la table, le message peut donc être précis.
  if (error.code === "23505") return "Un article utilise déjà cette adresse.";
  return error.message;
}

export async function modifierArticle(
  id: number,
  input: BlogPostInput,
): Promise<string | null> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return "Base de données non configurée.";

  const { error } = await supabase
    .from("blog_posts")
    .update(versLigne(input))
    .eq("id", id);

  if (!error) return null;
  if (error.code === "23505") return "Un article utilise déjà cette adresse.";
  return error.message;
}

export async function supprimerArticle(id: number): Promise<string | null> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return "Base de données non configurée.";

  // Les commentaires partent avec l'article : la contrainte porte
  // « on delete cascade ».
  const { error } = await supabase.from("blog_posts").delete().eq("id", id);
  return error ? error.message : null;
}

// ------------------------------------------------------------ commentaires

/**
 * Empreinte de l'adresse, pour repérer une vague de spam sans conserver
 * l'adresse elle-même. Le sel vient du secret de session : sans lui, un
 * dictionnaire des quatre milliards d'adresses IPv4 retrouverait
 * l'originale en quelques minutes.
 */
export function empreinteAdresse(adresse: string): string | null {
  const sel = process.env.ADMIN_SESSION_SECRET;
  if (!sel) return null;
  return createHash("sha256").update(`${sel}:${adresse}`).digest("hex").slice(0, 32);
}

/** Commentaires approuvés d'un article, du plus ancien au plus récent. */
export async function commentairesApprouves(
  postId: number,
): Promise<PublicComment[]> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return [];

  // La projection omet author_email et ip_hash : ces colonnes ne
  // traversent jamais la frontière du serveur.
  const { data, error } = await supabase
    .from("blog_comments")
    .select("id, author_name, body, created_at")
    .eq("post_id", postId)
    .eq("approved", true)
    .order("created_at", { ascending: true })
    .limit(200)
    .returns<{ id: number; author_name: string; body: string; created_at: string }[]>();

  if (error) return [];
  return (data ?? []).map((r) => ({
    id: Number(r.id),
    authorName: r.author_name,
    body: r.body,
    createdAt: r.created_at,
  }));
}

export async function enregistrerCommentaire(
  input: CommentInput,
): Promise<string | null> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return "Base de données non configurée.";

  const { error } = await supabase.from("blog_comments").insert({
    post_id: input.postId,
    author_name: input.authorName.trim(),
    author_email: input.authorEmail.trim().toLowerCase(),
    body: input.body.trim(),
    ip_hash: input.ipHash,
    // approved reste à false : la modération est a priori.
  });

  return error ? error.message : null;
}

type Jointure = BlogCommentRow & {
  blog_posts: { title: string; slug: string } | null;
};

/** Tous les commentaires pour la modération, les plus récents en tête. */
export async function listerCommentairesAdmin(): Promise<AdminComment[] | null> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("blog_comments")
    .select(
      "id, post_id, author_name, author_email, body, approved, created_at, blog_posts(title, slug)",
    )
    .order("created_at", { ascending: false })
    .limit(500)
    .returns<Jointure[]>();

  if (error) {
    console.error("[blog] lecture des commentaires impossible :", error.message);
    return null;
  }

  return (data ?? []).map((r) => {
    return {
      id: Number(r.id),
      postId: Number(r.post_id),
      postTitle: r.blog_posts?.title ?? "(article supprimé)",
      postSlug: r.blog_posts?.slug ?? "",
      authorName: r.author_name,
      authorEmail: r.author_email,
      body: r.body,
      approved: r.approved,
      createdAt: r.created_at,
    };
  });
}

export async function approuverCommentaire(
  id: number,
  approuve: boolean,
): Promise<string | null> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return "Base de données non configurée.";

  const { error } = await supabase
    .from("blog_comments")
    .update({ approved: approuve })
    .eq("id", id);

  return error ? error.message : null;
}

export async function supprimerCommentaire(id: number): Promise<string | null> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return "Base de données non configurée.";

  const { error } = await supabase.from("blog_comments").delete().eq("id", id);
  return error ? error.message : null;
}

/** Nombre de commentaires en attente, pour la pastille du back-office. */
export async function nombreCommentairesEnAttente(): Promise<number> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return 0;

  const { count, error } = await supabase
    .from("blog_comments")
    .select("id", { count: "exact", head: true })
    .eq("approved", false);

  return error ? 0 : (count ?? 0);
}
