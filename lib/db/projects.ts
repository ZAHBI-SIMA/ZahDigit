import { getSupabaseServerClient } from "@/lib/supabase/server";
import {
  isProjectAspect,
  type AdminProject,
  type ProjectInput,
} from "@/lib/db/project-types";
import {
  digitalProjects,
  videoProjects,
  type Project,
} from "@/content/realisations";

export * from "@/lib/db/project-types";

/**
 * Réalisations du portfolio, gérées depuis /admin/realisations.
 *
 * Le site public fusionne cette table avec `content/realisations.ts` :
 * une entrée en base dont le slug existe déjà dans le fichier remplace
 * celle du fichier. Table vide, le site affiche donc exactement ce qu'il
 * affichait avant l'arrivée du back-office.
 */

type Row = {
  id: number;
  slug: string;
  name: string;
  category: string;
  description: string;
  aspect: string;
  platform: string | null;
  client: string | null;
  year: number | null;
  sector: string | null;
  duration: string | null;
  project_type: string | null;
  video_url: string | null;
  cover_image: string | null;
  live_url: string | null;
  problem: string | null;
  solution: string | null;
  secondary: boolean;
  published: boolean;
  sort_order: number;
};

const COLUMNS =
  "id, slug, name, category, description, aspect, platform, client, year, " +
  "sector, duration, project_type, video_url, cover_image, live_url, " +
  "problem, solution, secondary, published, sort_order";

function toAdminProject(row: Row): AdminProject {
  return {
    id: Number(row.id),
    slug: row.slug,
    name: row.name,
    category: row.category,
    description: row.description,
    // La base accepte n'importe quelle chaîne ; on retombe sur le format
    // horizontal plutôt que de propager une valeur que le rendu ignorerait.
    aspect: isProjectAspect(row.aspect) ? row.aspect : "16:9",
    platform: row.platform,
    client: row.client,
    year: row.year,
    sector: row.sector,
    duration: row.duration,
    projectType: row.project_type,
    videoUrl: row.video_url,
    coverImage: row.cover_image,
    liveUrl: row.live_url,
    problem: row.problem,
    solution: row.solution,
    secondary: row.secondary,
    published: row.published,
    sortOrder: row.sort_order,
  };
}

/** Conversion vers la forme attendue par les composants d'affichage. */
function toPublicProject(p: AdminProject): Project {
  return {
    slug: p.slug,
    name: p.name,
    category: p.category,
    description: p.description,
    aspect: p.aspect,
    platform: p.platform ?? undefined,
    client: p.client ?? undefined,
    year: p.year ?? undefined,
    sector: p.sector ?? undefined,
    duration: p.duration ?? undefined,
    projectType: p.projectType ?? undefined,
    videoUrl: p.videoUrl ?? undefined,
    coverImage: p.coverImage ?? undefined,
    liveUrl: p.liveUrl ?? undefined,
    problem: p.problem ?? undefined,
    solution: p.solution ?? undefined,
    secondary: p.secondary,
  };
}

function toRow(input: ProjectInput) {
  return {
    slug: input.slug.trim(),
    name: input.name.trim(),
    category: input.category.trim(),
    description: input.description.trim(),
    aspect: input.aspect,
    platform: input.platform,
    client: input.client,
    year: input.year,
    sector: input.sector,
    duration: input.duration,
    project_type: input.projectType,
    video_url: input.videoUrl,
    cover_image: input.coverImage,
    live_url: input.liveUrl,
    problem: input.problem,
    solution: input.solution,
    secondary: input.secondary,
    published: input.published,
    sort_order: input.sortOrder,
    updated_at: new Date().toISOString(),
  };
}

/** Toutes les réalisations, brouillons compris. `null` si base absente. */
export async function listProjects(): Promise<AdminProject[] | null> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("projects")
    .select(COLUMNS)
    .order("sort_order", { ascending: true })
    .order("id", { ascending: false })
    .returns<Row[]>();

  if (error) {
    console.error("[projets] Lecture impossible :", error.message);
    return null;
  }
  return data.map(toAdminProject);
}

export async function getProjectById(id: number): Promise<AdminProject | null> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("projects")
    .select(COLUMNS)
    .eq("id", id)
    .maybeSingle<Row>();

  if (error) {
    console.error("[projets] Lecture impossible :", error.message);
    return null;
  }
  return data ? toAdminProject(data) : null;
}

type Resultat = { ok: true } | { ok: false; error: string };

/** Code PostgreSQL d'une violation de contrainte d'unicité. */
const SLUG_DEJA_PRIS = "23505";

export async function createProject(input: ProjectInput): Promise<Resultat> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return { ok: false, error: "Base de données non connectée." };

  const { error } = await supabase.from("projects").insert(toRow(input));

  if (error) {
    if (error.code === SLUG_DEJA_PRIS) {
      return { ok: false, error: "Une réalisation utilise déjà cet identifiant d'URL." };
    }
    console.error("[projets] Création impossible :", error.message);
    return { ok: false, error: "Enregistrement impossible. Réessayez." };
  }
  return { ok: true };
}

export async function updateProject(
  id: number,
  input: ProjectInput,
): Promise<Resultat> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return { ok: false, error: "Base de données non connectée." };

  const { error } = await supabase.from("projects").update(toRow(input)).eq("id", id);

  if (error) {
    if (error.code === SLUG_DEJA_PRIS) {
      return { ok: false, error: "Une réalisation utilise déjà cet identifiant d'URL." };
    }
    console.error("[projets] Mise à jour impossible :", error.message);
    return { ok: false, error: "Enregistrement impossible. Réessayez." };
  }
  return { ok: true };
}

export async function deleteProject(id: number): Promise<boolean> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return false;

  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) {
    console.error("[projets] Suppression impossible :", error.message);
    return false;
  }
  return true;
}

/**
 * Réalisations visibles du public : celles du fichier, enrichies et
 * surchargées par celles de la base. Une base muette laisse donc le site
 * exactement dans son état précédent.
 */
export async function getPublishedProjects(): Promise<{
  video: Project[];
  digital: Project[];
}> {
  const supabase = getSupabaseServerClient();
  const depuisFichier = [...videoProjects, ...digitalProjects];

  if (!supabase) return { video: videoProjects, digital: digitalProjects };

  const { data, error } = await supabase
    .from("projects")
    .select(COLUMNS)
    .eq("published", true)
    .order("sort_order", { ascending: true })
    .returns<Row[]>();

  if (error) {
    // Le portfolio est une page publique : une base en panne ne doit pas
    // la vider, encore moins la faire tomber.
    console.error("[projets] Lecture publique impossible, repli fichier :", error.message);
    return { video: videoProjects, digital: digitalProjects };
  }

  const depuisBase = data.map((r) => toPublicProject(toAdminProject(r)));
  const slugsBase = new Set(depuisBase.map((p) => p.slug));

  const fusion = [
    ...depuisBase,
    ...depuisFichier.filter((p) => !slugsBase.has(p.slug)),
  ];

  return {
    video: fusion.filter((p) => !p.secondary),
    digital: fusion.filter((p) => p.secondary),
  };
}

export async function getPublishedProjectBySlug(
  slug: string,
): Promise<Project | null> {
  const { video, digital } = await getPublishedProjects();
  return [...video, ...digital].find((p) => p.slug === slug) ?? null;
}
