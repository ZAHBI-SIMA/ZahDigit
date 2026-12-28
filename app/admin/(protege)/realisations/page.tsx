import Link from "next/link";
import { listProjects } from "@/lib/db/projects";
import { digitalProjects, videoProjects } from "@/content/realisations";
import { getDatabaseStatus } from "@/lib/db/status";
import { DatabaseNotice } from "../DatabaseNotice";
import { DeleteButton } from "./DeleteButton";

export const dynamic = "force-dynamic";

export const metadata = { title: "Réalisations" };

export default async function AdminProjectsPage() {
  const [projets, etatBase] = await Promise.all([
    listProjects(),
    getDatabaseStatus(),
  ]);
  const depuisFichier = [...videoProjects, ...digitalProjects];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white">Réalisations</h1>
          <p className="mt-1 text-sm text-white/50">
            Ce que le public voit sur /realisations.
          </p>
        </div>
        <Link
          href="/admin/realisations/nouveau"
          className="rounded-lg bg-orange px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-orange/90"
        >
          Nouvelle réalisation
        </Link>
      </div>

      {projets === null ? (
        <DatabaseNotice status={etatBase === "ok" ? "erreur" : etatBase} />
      ) : projets.length === 0 ? (
        <p className="rounded-xl border border-white/10 bg-white/[0.03] p-6 text-sm text-white/50">
          Aucune réalisation enregistrée. Le site affiche pour l&apos;instant
          celles écrites dans le code, listées plus bas.
        </p>
      ) : (
        <ul className="space-y-2">
          {projets.map((p) => (
            <li
              key={p.id}
              className="flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4"
            >
              <span
                className={`rounded px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wider ${
                  p.published
                    ? "bg-green-400/15 text-green-300"
                    : "bg-white/10 text-white/40"
                }`}
              >
                {p.published ? "En ligne" : "Brouillon"}
              </span>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-white">{p.name}</p>
                <p className="truncate text-xs text-white/40">
                  {p.category} · {p.aspect}
                  {p.videoUrl ? " · vidéo" : " · sans vidéo"}
                </p>
              </div>

              <Link
                href={`/admin/realisations/${p.id}`}
                className="text-xs font-semibold text-orange hover:underline"
              >
                Modifier
              </Link>
              <DeleteButton id={p.id} slug={p.slug} nom={p.name} />
            </li>
          ))}
        </ul>
      )}

      {depuisFichier.length > 0 && (
        <section className="rounded-xl border border-white/10 bg-white/[0.02] p-5">
          <h2 className="text-sm font-semibold text-white">
            Écrites dans le code
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-white/40">
            Ces réalisations viennent de content/realisations.ts et restent
            visibles du public. Pour en reprendre une ici, créez-la avec le
            même identifiant d&apos;URL : la version enregistrée prendra le
            dessus.
          </p>
          <ul className="mt-3 space-y-1.5">
            {depuisFichier.map((p) => (
              <li key={p.slug} className="text-xs text-white/50">
                <span className="text-white/70">{p.name}</span>
                <span className="text-white/30"> — {p.slug}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
