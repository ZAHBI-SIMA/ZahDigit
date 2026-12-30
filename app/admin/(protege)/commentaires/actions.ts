"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/admin";
import { approuverCommentaire, supprimerCommentaire } from "@/lib/db/blog";

export type EtatModeration = { error?: string };

function entier(form: FormData, nom: string): number | null {
  const valeur = form.get(nom);
  if (typeof valeur !== "string") return null;
  const n = Number.parseInt(valeur, 10);
  return Number.isFinite(n) ? n : null;
}

/**
 * Approuver ou retirer un commentaire.
 *
 * Une seule action pour les deux sens : retirer un commentaire déjà en
 * ligne, c'est repasser `approved` à false. Le garder en base plutôt
 * que le supprimer laisse la possibilité de se raviser, et conserve la
 * trace si l'auteur revient à la charge.
 */
export async function basculerApprobationAction(
  _etat: EtatModeration,
  form: FormData,
): Promise<EtatModeration> {
  await requireAdmin();

  const id = entier(form, "id");
  if (id === null) return { error: "Commentaire introuvable." };

  const erreur = await approuverCommentaire(id, form.get("approuver") === "oui");
  if (erreur) return { error: erreur };

  revalidatePath("/admin/commentaires");
  const slug = form.get("slug");
  if (typeof slug === "string" && slug) revalidatePath(`/blog/${slug}`);
  return {};
}

export async function supprimerCommentaireAction(
  _etat: EtatModeration,
  form: FormData,
): Promise<EtatModeration> {
  await requireAdmin();

  const id = entier(form, "id");
  if (id === null) return { error: "Commentaire introuvable." };

  const erreur = await supprimerCommentaire(id);
  if (erreur) return { error: erreur };

  revalidatePath("/admin/commentaires");
  const slug = form.get("slug");
  if (typeof slug === "string" && slug) revalidatePath(`/blog/${slug}`);
  return {};
}
