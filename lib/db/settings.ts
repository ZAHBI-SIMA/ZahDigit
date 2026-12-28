import { getSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Réglages modifiables depuis /admin/reglages.
 *
 * Principe : le code garde ses valeurs par défaut (lib/site-config.ts,
 * content/offres.ts). Une ligne dans app_settings ne sert qu'à surcharger
 * l'une d'elles. Conséquence utile : si la base est injoignable, le site
 * public continue de s'afficher avec les valeurs du code au lieu de tomber.
 *
 * L'accès passe par l'API REST de Supabase avec la clé service_role, qui
 * contourne Row Level Security. Ce module reste donc strictement serveur.
 */

export const SETTING_KEYS = [
  "contact_phone",
  "contact_phone_href",
  "contact_email",
  "price_starter",
  "price_growth",
  "price_premium",
] as const;

export type SettingKey = (typeof SETTING_KEYS)[number];

export function isSettingKey(value: string): value is SettingKey {
  return (SETTING_KEYS as readonly string[]).includes(value);
}

/** Les surcharges enregistrées. Objet vide si la base est absente. */
export async function getSettings(): Promise<Partial<Record<SettingKey, string>>> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return {};

  const { data, error } = await supabase.from("app_settings").select("key, value");

  if (error) {
    // Le site public lit ces réglages : une base en panne ne doit jamais
    // faire tomber la page d'accueil.
    console.error("[settings] Lecture impossible, valeurs par défaut :", error.message);
    return {};
  }

  const settings: Partial<Record<SettingKey, string>> = {};
  for (const row of data) {
    if (isSettingKey(row.key)) settings[row.key] = row.value;
  }
  return settings;
}

/**
 * Écrit une surcharge. `upsert` sur la clé primaire : une seule requête
 * pour insérer ou remplacer, sans lecture préalable ni risque d'écriture
 * concurrente — l'équivalent REST d'un ON CONFLICT DO UPDATE.
 */
async function writeSetting(key: string, value: string): Promise<boolean> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return false;

  const { error } = await supabase
    .from("app_settings")
    .upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: "key" });

  if (error) {
    console.error("[settings] Enregistrement impossible :", error.message);
    return false;
  }
  return true;
}

export async function setSetting(
  key: SettingKey,
  value: string,
): Promise<boolean> {
  return writeSetting(key, value.trim());
}

/**
 * Haché du mot de passe administrateur, s'il a été changé depuis le
 * back-office.
 *
 * Volontairement hors de SETTING_KEYS : les réglages de cette liste sont
 * lus en bloc et affichés dans un formulaire. Un haché n'a rien à y faire,
 * même s'il n'est pas directement exploitable.
 */
const PASSWORD_KEY = "admin_password_hash";

export async function getStoredPasswordHash(): Promise<string | null> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("app_settings")
    .select("value")
    .eq("key", PASSWORD_KEY)
    .maybeSingle();

  if (error) {
    // Une base en panne ne doit pas verrouiller l'accès au back-office :
    // l'appelant se rabat alors sur ADMIN_PASSWORD_HASH.
    console.error("[settings] Haché inaccessible, repli sur .env :", error.message);
    return null;
  }

  return data?.value ?? null;
}

export async function setStoredPasswordHash(hash: string): Promise<boolean> {
  return writeSetting(PASSWORD_KEY, hash);
}
