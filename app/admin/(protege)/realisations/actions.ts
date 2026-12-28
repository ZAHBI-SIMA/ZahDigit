"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/admin";
import {
  createProject,
  deleteProject,
  updateProject,
} from "@/lib/db/projects";
import {
  isProjectAspect,
  slugify,
  validateProject,
  type ProjectInput,
} from "@/lib/db/project-types";

export type FormState = { error?: string };

/** Champ texte vidé par l'utilisateur : NULL plutôt que chaîne vide. */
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

function lireFormulaire(form: FormData): ProjectInput {
  const nom = obligatoire(form, "name");
  const slugSaisi = obligatoire(form, "slug");
  const aspectSaisi = obligatoire(form, "aspect");
  const anneeSaisie = texte(form, "year");
  const ordreSaisi = texte(form, "sortOrder");

  return {
    // Un identifiant laissé vide est déduit du nom : le cas courant est
    // de ne pas vouloir s'en occuper.
    slug: slugSaisi ? slugify(slugSaisi) : slugify(nom),
    name: nom,
    category: obligatoire(form, "category"),
    description: obligatoire(form, "description"),
    aspect: isProjectAspect(aspectSaisi) ? aspectSaisi : "16:9",
    platform: texte(form, "platform"),
    client: texte(form, "client"),
    year: anneeSaisie ? Number.parseInt(anneeSaisie, 10) || null : null,
    sector: texte(form, "sector"),
    duration: texte(form, "duration"),
    projectType: texte(form, "projectType"),
    videoUrl: texte(form, "videoUrl"),
    coverImage: texte(form, "coverImage"),
    liveUrl: texte(form, "liveUrl"),
    problem: texte(form, "problem"),
    solution: texte(form, "solution"),
    secondary: form.get("secondary") === "on",
    published: form.get("published") === "on",
    sortOrder: ordreSaisi ? Number.parseInt(ordreSaisi, 10) || 0 : 0,
  };
}

/**
 * Les pages publiques du portfolio sont mises en cache. Sans cette
 * invalidation, une réalisation ajoutée n'apparaîtrait qu'au prochain
 * déploiement.
 */
function rafraichirPortfolio(slug: string) {
  revalidatePath("/admin/realisations");
  revalidatePath("/realisations");
  revalidatePath(`/realisations/${slug}`);
  revalidatePath("/");
}

export async function createProjectAction(
  _etat: FormState,
  form: FormData,
): Promise<FormState> {
  // Une action serveur est un point d'entrée HTTP à part entière : la
  // garde du layout ne la couvre pas.
  await requireAdmin();

  const saisie = lireFormulaire(form);
  const invalide = validateProject(saisie);
  if (invalide) return { error: invalide };

  const resultat = await createProject(saisie);
  if (!resultat.ok) return { error: resultat.error };

  rafraichirPortfolio(saisie.slug);
  redirect("/admin/realisations");
}

export async function updateProjectAction(
  _etat: FormState,
  form: FormData,
): Promise<FormState> {
  await requireAdmin();

  const id = Number.parseInt(obligatoire(form, "id"), 10);
  if (!Number.isFinite(id)) return { error: "Réalisation introuvable." };

  const saisie = lireFormulaire(form);
  const invalide = validateProject(saisie);
  if (invalide) return { error: invalide };

  const resultat = await updateProject(id, saisie);
  if (!resultat.ok) return { error: resultat.error };

  rafraichirPortfolio(saisie.slug);
  redirect("/admin/realisations");
}

export async function deleteProjectAction(
  _etat: FormState,
  form: FormData,
): Promise<FormState> {
  await requireAdmin();

  const id = Number.parseInt(obligatoire(form, "id"), 10);
  if (!Number.isFinite(id)) return { error: "Réalisation introuvable." };

  const supprime = await deleteProject(id);
  if (!supprime) return { error: "Suppression impossible." };

  rafraichirPortfolio(obligatoire(form, "slug"));
  return {};
}
