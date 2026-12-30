"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/admin";
import {
  creerArticle,
  modifierArticle,
  supprimerArticle,
  slugifier,
  type BlogPostInput,
} from "@/lib/db/blog";

export type EtatFormulaire = { error?: string };

function texte(form: FormData, nom: string): string | null {
  const valeur = form.get(nom);
  if (typeof valeur !== "string") return null;
  const propre = valeur.trim();
  return propre.length > 0 ? propre : null;
}

function obligatoire(form: FormData, nom: string): string {
  const valeur = form.get(nom);
  return typeof valeur === "string" ? valeur.trim() : "";
}

function lireFormulaire(form: FormData): BlogPostInput {
  const titre = obligatoire(form, "title");
  const slugSaisi = obligatoire(form, "slug");
  const dateSaisie = texte(form, "publishedAt");
  const publie = form.get("published") === "on";

  return {
    // Un identifiant laissé vide est déduit du titre : le cas courant
    // est de ne pas vouloir s'en occuper.
    slug: slugSaisi ? slugifier(slugSaisi) : slugifier(titre),
    title: titre,
    excerpt: obligatoire(form, "excerpt"),
    content: typeof form.get("content") === "string"
      ? String(form.get("content"))
      : "",
    coverImage: texte(form, "coverImage"),
    coverAlt: texte(form, "coverAlt"),
    author: obligatoire(form, "author") || "ZahDigit",
    category: obligatoire(form, "category") || "Production vidéo",
    published: publie,
    // Publier sans date donnerait un article sans repère temporel, que
    // le filtre public écarterait d'ailleurs. On date d'aujourd'hui.
    publishedAt: dateSaisie
      ? new Date(dateSaisie).toISOString()
      : publie
        ? new Date().toISOString()
        : null,
  };
}

function valider(saisie: BlogPostInput): string | null {
  if (saisie.title.length < 3) return "Le titre est trop court.";
  if (!saisie.slug) return "L'adresse de l'article est vide ou invalide.";
  if (saisie.excerpt.length < 20)
    return "L'extrait doit faire au moins 20 caractères : il sert de résumé dans les listes et les partages.";
  if (saisie.excerpt.length > 300)
    return "L'extrait dépasse 300 caractères ; il serait tronqué dans les résultats de recherche.";
  if (saisie.content.trim().length < 50)
    return "Le contenu de l'article est trop court.";
  if (saisie.coverImage && !/^https?:\/\//i.test(saisie.coverImage))
    return "L'image de couverture doit être une adresse commençant par https://";
  if (saisie.coverImage && !saisie.coverAlt)
    return "Décrivez l'image de couverture : sans texte alternatif, elle est invisible pour un lecteur d'écran et pour un moteur.";
  return null;
}

/**
 * Les pages du blog sont rendues à la demande, mais l'accueil et la
 * liste peuvent être servis depuis le cache de Next. Sans cette
 * invalidation, un article publié n'apparaîtrait qu'à l'expiration.
 */
function rafraichirBlog(slug: string) {
  revalidatePath("/admin/blog");
  revalidatePath("/blog");
  revalidatePath(`/blog/${slug}`);
  revalidatePath("/");
  revalidatePath("/sitemap.xml");
}

export async function creerArticleAction(
  _etat: EtatFormulaire,
  form: FormData,
): Promise<EtatFormulaire> {
  // Une action serveur est un point d'entrée HTTP à part entière : la
  // garde du layout ne la couvre pas.
  await requireAdmin();

  const saisie = lireFormulaire(form);
  const invalide = valider(saisie);
  if (invalide) return { error: invalide };

  const erreur = await creerArticle(saisie);
  if (erreur) return { error: erreur };

  rafraichirBlog(saisie.slug);
  redirect("/admin/blog");
}

export async function modifierArticleAction(
  _etat: EtatFormulaire,
  form: FormData,
): Promise<EtatFormulaire> {
  await requireAdmin();

  const id = Number.parseInt(obligatoire(form, "id"), 10);
  if (!Number.isFinite(id)) return { error: "Article introuvable." };

  const saisie = lireFormulaire(form);
  const invalide = valider(saisie);
  if (invalide) return { error: invalide };

  const erreur = await modifierArticle(id, saisie);
  if (erreur) return { error: erreur };

  rafraichirBlog(saisie.slug);
  redirect("/admin/blog");
}

export async function supprimerArticleAction(
  _etat: EtatFormulaire,
  form: FormData,
): Promise<EtatFormulaire> {
  await requireAdmin();

  const id = Number.parseInt(obligatoire(form, "id"), 10);
  if (!Number.isFinite(id)) return { error: "Article introuvable." };

  const erreur = await supprimerArticle(id);
  if (erreur) return { error: erreur };

  rafraichirBlog(obligatoire(form, "slug"));
  return {};
}
