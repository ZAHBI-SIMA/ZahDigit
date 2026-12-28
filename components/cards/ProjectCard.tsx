import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/content/realisations";

export function ProjectCard({ project }: { project: Project }) {
  const detailHref = `/realisations/${project.slug}`;
  const isVertical = project.aspect === "9:16";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-light-gray bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_40px_-12px_rgba(31,46,66,0.25)]">
      <Link
        href={detailHref}
        className="relative block w-full overflow-hidden bg-navy"
        style={{ aspectRatio: isVertical ? "9 / 16" : "16 / 9" }}
      >
        {project.coverImage ? (
          <Image
            src={project.coverImage}
            alt={`Aperçu du projet ${project.name}`}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center font-mono text-xs text-white/30">
            {project.aspect}
          </span>
        )}

        {project.platform && (
          <span className="absolute left-3 top-3 rounded bg-navy/85 px-2 py-1 text-[0.65rem] font-semibold uppercase tracking-wider text-orange">
            {project.platform}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <span className="text-[0.7rem] font-semibold uppercase tracking-wider text-orange">
          {project.category}
        </span>
        <Link href={detailHref} className="mt-1.5 hover:underline">
          <h3 className="text-base font-semibold text-navy">{project.name}</h3>
        </Link>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-gray">
          {project.description}
        </p>

        {project.videoUrl ? (
          // Lien interne : la vidéo se lit désormais sur la page détail,
          // qui porte aussi le contexte du projet et l'appel à l'action.
          <Link
            href={detailHref}
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-orange hover:underline"
          >
            Voir la vidéo →
          </Link>
        ) : project.liveUrl ? (
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-orange hover:underline"
          >
            Voir le projet ↗
          </a>
        ) : (
          <Link
            href={detailHref}
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-orange hover:underline"
          >
            Voir le projet →
          </Link>
        )}
      </div>
    </article>
  );
}
