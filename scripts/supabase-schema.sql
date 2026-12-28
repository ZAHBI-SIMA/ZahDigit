-- =====================================================================
--  Schéma de la base ZahDigit — Supabase
--
--  À exécuter une seule fois :
--    Console Supabase > SQL Editor > New query > coller > Run
--
--  Rejouable sans risque : chaque instruction est idempotente.
-- =====================================================================

-- Demandes de projet reçues depuis le formulaire de contact
create table if not exists public.leads (
  id            bigserial primary key,
  created_at    timestamptz not null default now(),
  full_name     text        not null,
  company       text,
  email         text        not null,
  phone         text,
  project_type  text        not null,
  budget_range  text        not null,
  timeline      text,
  description   text        not null,
  consent_rgpd  boolean     not null,
  utm_source    text,
  utm_medium    text,
  utm_campaign  text,
  utm_content   text,
  utm_term      text,
  status        text        not null default 'new'
);

-- Note interne saisie depuis le back-office (compte-rendu d'appel, prix proposé)
alter table public.leads add column if not exists admin_note text;

-- Le tableau de bord lit toujours par date décroissante
create index if not exists leads_created_at_idx on public.leads (created_at desc);

-- Réglages modifiables depuis /admin/reglages : simple magasin clé/valeur.
-- Le code garde ses valeurs par défaut ; une ligne ici ne fait qu'en
-- surcharger une.
create table if not exists public.app_settings (
  key        text primary key,
  value      text        not null,
  updated_at timestamptz not null default now()
);

-- =====================================================================
--  SÉCURITÉ — ne pas retirer
--
--  Row Level Security est activé SANS aucune policy. C'est volontaire :
--  Postgres refuse alors toute lecture et toute écriture par défaut.
--
--  Conséquence : la clé publishable (sb_publishable_…), qui est visible
--  de tout le monde dans le navigateur, ne peut ni lire les prospects
--  ni modifier les réglages. Seule la clé service_role — utilisée
--  uniquement côté serveur, jamais envoyée au navigateur — contourne
--  RLS par conception.
--
--  Ne jamais ajouter « create policy … for select using (true) » sur
--  ces deux tables : cela rendrait publics les noms, emails et
--  téléphones de tous tes prospects.
-- =====================================================================
alter table public.leads        enable row level security;
alter table public.app_settings enable row level security;
