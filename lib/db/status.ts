import { getSupabaseServerClient } from "@/lib/supabase/server";

/**
 * État de la connexion à la base, du point de vue du back-office.
 *
 * Distinguer ces cas évite un message trompeur : une clé bien renseignée
 * mais un schéma jamais appliqué produisent la même absence de données,
 * alors que les gestes de correction n'ont rien à voir.
 */
export type DatabaseStatus = "ok" | "cle-absente" | "tables-absentes" | "erreur";

/** Code renvoyé par PostgREST quand la table n'est pas dans son schéma. */
const TABLE_INCONNUE = "PGRST205";

export async function getDatabaseStatus(): Promise<DatabaseStatus> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return "cle-absente";

  // Volontairement SANS `head: true`. Une requête HEAD n'a pas de corps,
  // or le code d'erreur de PostgREST voyage justement dans ce corps :
  // supabase-js rendrait alors `error: null` sur une table inexistante,
  // et ce diagnostic conclurait « tout va bien » à tort.
  const { error } = await supabase.from("app_settings").select("key").limit(1);

  if (!error) return "ok";
  if (error.code === TABLE_INCONNUE) return "tables-absentes";

  console.error("[base] Diagnostic :", error.code, error.message);
  return "erreur";
}
