/**
 * Schéma de base Postgres (Supabase), appliqué automatiquement au
 * démarrage du serveur (voir instrumentation.ts) et lors du premier
 * accès à la base si le serveur n'a pas eu l'occasion de le faire.
 * `CREATE TABLE IF NOT EXISTS` est idempotent : sans effet si la table
 * existe déjà.
 */
export const MIGRATIONS: string[] = [
  `CREATE TABLE IF NOT EXISTS leads (
    id BIGSERIAL PRIMARY KEY,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    full_name TEXT NOT NULL,
    company TEXT,
    email TEXT NOT NULL,
    phone TEXT,
    project_type TEXT NOT NULL,
    budget_range TEXT NOT NULL,
    timeline TEXT,
    description TEXT NOT NULL,
    consent_rgpd BOOLEAN NOT NULL,
    utm_source TEXT,
    utm_medium TEXT,
    utm_campaign TEXT,
    utm_content TEXT,
    utm_term TEXT,
    status TEXT NOT NULL DEFAULT 'new'
  )`,

  // Note interne saisie depuis le back-office (compte-rendu d'appel, prix
  // proposé). ADD COLUMN IF NOT EXISTS rend l'instruction rejouable sur une
  // base où la colonne existe déjà.
  `ALTER TABLE leads ADD COLUMN IF NOT EXISTS admin_note TEXT`,

  // Tri du tableau de bord : les demandes sont toujours lues par date
  // décroissante, cet index évite un balayage complet quand la table grossit.
  `CREATE INDEX IF NOT EXISTS leads_created_at_idx ON leads (created_at DESC)`,

  // Réglages modifiables depuis /admin/reglages. Un simple magasin
  // clé/valeur : le code garde ses valeurs par défaut, et une ligne ici ne
  // sert qu'à en surcharger une. La base absente, le site fonctionne
  // normalement avec les valeurs du code.
  `CREATE TABLE IF NOT EXISTS app_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )`,
];
