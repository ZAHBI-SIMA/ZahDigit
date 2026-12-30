-- =====================================================================
--  Blog — articles et commentaires
--
--  À exécuter dans la console Supabase : SQL Editor → New query → Run.
--  Le script est idempotent : le relancer ne détruit rien.
-- =====================================================================

create table if not exists public.blog_posts (
  id           bigserial   primary key,
  slug         text        not null unique,
  title        text        not null,
  -- Résumé affiché dans la liste, sur l'accueil et dans les partages.
  excerpt      text        not null,
  -- Corps de l'article, en Markdown.
  content      text        not null,
  cover_image  text,
  -- Texte alternatif de la couverture : une image sans description est
  -- invisible pour un lecteur d'écran et pour un moteur.
  cover_alt    text,
  author       text        not null default 'ZahDigit',
  -- Pour le regroupement et le fil d'Ariane.
  category     text        not null default 'Production vidéo',
  -- Un brouillon reste invisible du public.
  published    boolean     not null default false,
  -- Date affichée au lecteur. Distincte de created_at : on peut rédiger
  -- aujourd'hui un article daté de la semaine prochaine.
  published_at timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists blog_posts_published_idx
  on public.blog_posts (published, published_at desc);

create table if not exists public.blog_comments (
  id           bigserial   primary key,
  -- on delete cascade : supprimer un article emporte ses commentaires.
  -- Les laisser orphelins produirait des lignes que rien n'affiche et
  -- que personne ne pense à nettoyer.
  post_id      bigint      not null references public.blog_posts (id) on delete cascade,
  author_name  text        not null,
  -- Jamais affiché publiquement : sert à répondre et à identifier un
  -- récidiviste. Le formulaire l'annonce comme tel.
  author_email text        not null,
  body         text        not null,
  -- Modération a priori : un commentaire n'est visible qu'une fois
  -- approuvé. Par défaut false, donc invisible.
  approved     boolean     not null default false,
  -- Conservée pour repérer les vagues de spam venant d'une même source.
  ip_hash      text,
  created_at   timestamptz not null default now()
);

create index if not exists blog_comments_post_idx
  on public.blog_comments (post_id, approved, created_at desc);

-- =====================================================================
--  SÉCURITÉ — ne pas retirer
--
--  Comme les autres tables, RLS est activé SANS policy : Postgres
--  refuse alors toute lecture et toute écriture par défaut, et la clé
--  publishable visible dans le navigateur ne peut rien faire.
--
--  C'est important ici plus qu'ailleurs : blog_comments contient les
--  adresses email des visiteurs, et les commentaires non approuvés ne
--  doivent être lisibles que de l'administrateur. Une policy
--  « for select using (true) » exposerait les deux.
--
--  Tous les accès passent par le serveur, avec la clé service_role.
-- =====================================================================
alter table public.blog_posts    enable row level security;
alter table public.blog_comments enable row level security;
