import { getSupabaseServerClient } from "@/lib/supabase/server";
import {
  isLeadStatus,
  LEAD_STATUSES,
  type AdminLead,
  type LeadStatus,
} from "@/lib/db/lead-types";

// Réexport : les appelants serveur gardent un point d'entrée unique.
export * from "@/lib/db/lead-types";

/**
 * Lecture et suivi des demandes de projet depuis le back-office.
 *
 * L'accès passe par l'API REST de Supabase (HTTPS) plutôt que par une
 * connexion PostgreSQL directe : l'hôte direct de Supabase ne résout
 * qu'en IPv6, que tous les hébergeurs ne savent pas joindre.
 *
 * Toutes les fonctions renvoient `null` ou `false` quand la base n'est
 * pas configurée, plutôt que de lever une exception : le back-office
 * affiche alors un message explicite au lieu d'une page d'erreur.
 *
 * La clé utilisée est `service_role`, qui contourne Row Level Security.
 * Ce module ne doit donc jamais être importé par un composant client.
 */

type Row = {
  id: number;
  /** L'API REST renvoie une chaîne ISO, là où le pilote pg rendait un Date. */
  created_at: string;
  full_name: string;
  company: string | null;
  email: string;
  phone: string | null;
  project_type: string;
  budget_range: string;
  timeline: string | null;
  description: string;
  status: string;
  admin_note: string | null;
  utm_source: string | null;
  utm_campaign: string | null;
};

const SELECT_COLUMNS =
  "id, created_at, full_name, company, email, phone, project_type, " +
  "budget_range, timeline, description, status, admin_note, " +
  "utm_source, utm_campaign";

function toLead(row: Row): AdminLead {
  return {
    id: Number(row.id),
    createdAt: new Date(row.created_at),
    fullName: row.full_name,
    company: row.company,
    email: row.email,
    phone: row.phone,
    projectType: row.project_type,
    budgetRange: row.budget_range,
    timeline: row.timeline,
    description: row.description,
    status: isLeadStatus(row.status) ? row.status : "new",
    adminNote: row.admin_note,
    utmSource: row.utm_source,
    utmCampaign: row.utm_campaign,
  };
}

/**
 * PostgREST plafonne chaque réponse, par défaut à 1000 lignes, et ce
 * sans erreur : une liste tronquée ressemble à une liste complète.
 * On pagine donc explicitement jusqu'à épuisement.
 */
const PAGE_SIZE = 1000;

/** Toutes les demandes, les plus récentes d'abord. `null` si base absente. */
export async function listLeads(
  statusFilter?: LeadStatus,
): Promise<AdminLead[] | null> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return null;

  const leads: AdminLead[] = [];

  for (let from = 0; ; from += PAGE_SIZE) {
    let query = supabase
      .from("leads")
      .select(SELECT_COLUMNS)
      .order("created_at", { ascending: false })
      .range(from, from + PAGE_SIZE - 1);

    // `eq` paramètre la requête côté PostgREST : la valeur est transmise
    // hors de la chaîne SQL, donc sans risque d'injection.
    if (statusFilter) query = query.eq("status", statusFilter);

    const { data, error } = await query.returns<Row[]>();

    if (error) {
      console.error("[admin] Lecture des demandes impossible :", error.message);
      return null;
    }

    leads.push(...data.map(toLead));
    if (data.length < PAGE_SIZE) break;
  }

  return leads;
}

export async function getLead(id: number): Promise<AdminLead | null> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("leads")
    .select(SELECT_COLUMNS)
    .eq("id", id)
    .maybeSingle<Row>();

  if (error) {
    console.error("[admin] Lecture de la demande impossible :", error.message);
    return null;
  }

  return data ? toLead(data) : null;
}

/** Nombre de demandes par statut, pour les compteurs du tableau de bord. */
export async function countByStatus(): Promise<Record<string, number> | null> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return null;

  // `head: true` ne transfère aucune ligne : seul l'en-tête de comptage
  // revient. Le résultat reste donc exact même au-delà du plafond de
  // pagination, ce qu'un comptage côté JavaScript ne garantirait pas.
  const resultats = await Promise.all(
    LEAD_STATUSES.map(async (status) => {
      const { count, error } = await supabase
        .from("leads")
        .select("*", { count: "exact", head: true })
        .eq("status", status);
      return { status, count, error };
    }),
  );

  const echec = resultats.find((r) => r.error);
  if (echec?.error) {
    console.error("[admin] Comptage impossible :", echec.error.message);
    return null;
  }

  // Une requête HEAD n'a pas de corps : sur une table inexistante,
  // PostgREST répond 404 mais supabase-js n'a aucun JSON à analyser et
  // rend `error: null`. Seul `count` resté nul trahit alors l'échec —
  // sans ce test, le tableau de bord afficherait des zéros rassurants.
  if (resultats.every((r) => r.count === null)) {
    console.error("[admin] Comptage sans réponse — la table leads existe-t-elle ?");
    return null;
  }

  const counts: Record<string, number> = {};
  for (const r of resultats) counts[r.status] = r.count ?? 0;
  return counts;
}

export async function updateLeadStatus(
  id: number,
  status: LeadStatus,
): Promise<boolean> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return false;

  const { error, count } = await supabase
    .from("leads")
    .update({ status }, { count: "exact" })
    .eq("id", id);

  if (error) {
    console.error("[admin] Changement de statut impossible :", error.message);
    return false;
  }
  return (count ?? 0) > 0;
}

export async function updateLeadNote(
  id: number,
  note: string,
): Promise<boolean> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return false;

  const trimmed = note.trim();

  const { error, count } = await supabase
    .from("leads")
    // Une note vidée redevient NULL plutôt qu'une chaîne vide : la base
    // garde ainsi une seule façon de représenter « pas de note ».
    .update({ admin_note: trimmed.length > 0 ? trimmed : null }, { count: "exact" })
    .eq("id", id);

  if (error) {
    console.error("[admin] Enregistrement de la note impossible :", error.message);
    return false;
  }
  return (count ?? 0) > 0;
}
