"use server";

import { revalidatePath } from "next/cache";

import { requireAdmin } from "@/lib/auth/admin";
import { updateLeadNote, updateLeadStatus } from "@/lib/db/admin-leads";
import { isLeadStatus } from "@/lib/db/lead-types";

/**
 * Chaque action revérifie la session avec `requireAdmin()`.
 *
 * Ce n'est pas redondant avec le layout : une action serveur est un point
 * d'entrée HTTP à part entière, appelable directement sans jamais passer
 * par la page. Sans cette ligne, n'importe qui pourrait modifier un statut.
 */

export type ActionResult = { ok?: string; error?: string };

export async function changeStatus(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  await requireAdmin();

  const id = Number(formData.get("id"));
  const status = String(formData.get("status") ?? "");

  if (!Number.isInteger(id) || id <= 0) {
    return { error: "Demande introuvable." };
  }
  if (!isLeadStatus(status)) {
    return { error: "Statut inconnu." };
  }

  const done = await updateLeadStatus(id, status);
  if (!done) {
    return { error: "Base de données indisponible : rien n'a été enregistré." };
  }

  revalidatePath("/admin");
  return { ok: "Statut mis à jour." };
}

export async function saveNote(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  await requireAdmin();

  const id = Number(formData.get("id"));
  const note = String(formData.get("note") ?? "");

  if (!Number.isInteger(id) || id <= 0) {
    return { error: "Demande introuvable." };
  }
  if (note.length > 5000) {
    return { error: "Note trop longue (5 000 caractères maximum)." };
  }

  const done = await updateLeadNote(id, note);
  if (!done) {
    return { error: "Base de données indisponible : rien n'a été enregistré." };
  }

  revalidatePath("/admin");
  return { ok: "Note enregistrée." };
}
