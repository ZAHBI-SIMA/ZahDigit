"use server";

import { revalidatePath } from "next/cache";

import { requireAdmin, verifyCredentials } from "@/lib/auth/admin";
import { hashPassword } from "@/lib/auth/password";
import {
  isSettingKey,
  setSetting,
  setStoredPasswordHash,
  type SettingKey,
} from "@/lib/db/settings";

export type SettingsResult = { ok?: string; error?: string };

const PRICE_KEYS: SettingKey[] = [
  "price_starter",
  "price_growth",
  "price_premium",
];

export async function saveSettings(
  _previous: SettingsResult,
  formData: FormData,
): Promise<SettingsResult> {
  await requireAdmin();

  const updates: [SettingKey, string][] = [];

  for (const [rawKey, rawValue] of formData.entries()) {
    if (!isSettingKey(rawKey)) continue;

    const value = String(rawValue).trim();
    if (value.length === 0) continue;
    if (value.length > 200) {
      return { error: `Valeur trop longue pour « ${rawKey} ».` };
    }

    // Les prix alimentent formatPrice(), qui attend un nombre : une saisie
    // comme « 35 000 FCFA » afficherait NaN sur le site public.
    if (PRICE_KEYS.includes(rawKey)) {
      const digits = value.replace(/[\s\u202f\u00a0]/g, "");
      if (!/^\d+$/.test(digits)) {
        return {
          error: `Le prix « ${value} » doit être un nombre entier, sans devise ni espace.`,
        };
      }
      updates.push([rawKey, digits]);
      continue;
    }

    updates.push([rawKey, value]);
  }

  if (updates.length === 0) {
    return { error: "Aucune valeur à enregistrer." };
  }

  for (const [key, value] of updates) {
    const done = await setSetting(key, value);
    if (!done) {
      return {
        error:
          "Base de données non connectée : les réglages ne peuvent pas être enregistrés.",
      };
    }
  }

  // Les réglages sont lus par le site public : il faut en vider le cache.
  revalidatePath("/", "layout");
  return { ok: `${updates.length} réglage(s) enregistré(s).` };
}

export async function changePassword(
  _previous: SettingsResult,
  formData: FormData,
): Promise<SettingsResult> {
  const session = await requireAdmin();

  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  // Exiger le mot de passe actuel empêche qu'une session laissée ouverte
  // sur un poste partagé serve à verrouiller le compte.
  if (!(await verifyCredentials(session.email, current))) {
    return { error: "Mot de passe actuel incorrect." };
  }

  if (next.length < 12) {
    return { error: "Le nouveau mot de passe doit faire 12 caractères minimum." };
  }
  if (next === current) {
    return { error: "Le nouveau mot de passe est identique à l'actuel." };
  }
  if (next !== confirm) {
    return { error: "La confirmation ne correspond pas." };
  }

  const stored = await setStoredPasswordHash(await hashPassword(next));
  if (!stored) {
    return {
      error:
        "Base de données non connectée : le mot de passe n'a pas pu être changé. " +
        "Modifiez ADMIN_PASSWORD_HASH dans .env.local en attendant.",
    };
  }

  return { ok: "Mot de passe changé. Il sera demandé à la prochaine connexion." };
}
