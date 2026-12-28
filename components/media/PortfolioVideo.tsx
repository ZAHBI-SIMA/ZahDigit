import type { Project } from "@/content/realisations";
import { resolveVideoSource } from "@/lib/media/video-source";

/**
 * Lecteur vidéo d'une réalisation.
 *
 * Composant serveur : aucun JavaScript n'est envoyé au navigateur. Les
 * contrôles de lecture sont ceux du navigateur, déjà accessibles au clavier
 * et traduits dans la langue de l'utilisateur.
 */
export function PortfolioVideo({
  project,
  className = "",
}: {
  project: Project;
  className?: string;
}) {
  if (!project.videoUrl) return null;

  const source = resolveVideoSource(project.videoUrl);
  const ratio = project.aspect === "9:16" ? "9 / 16" : "16 / 9";

  // Une vidéo verticale ne doit pas occuper toute la largeur sur grand écran :
  // elle deviendrait démesurément haute.
  const width =
    project.aspect === "9:16" ? "mx-auto w-full max-w-sm" : "w-full";

  if (source.kind === "link") {
    return (
      <div className={`${width} ${className}`}>
        <div
          className="flex flex-col items-center justify-center gap-4 rounded-2xl bg-navy p-10 text-center"
          style={{ aspectRatio: ratio }}
        >
          <p className="text-sm text-white/70">
            Cette vidéo est publiée sur une plateforme qui ne permet pas la
            lecture intégrée.
          </p>
          <a
            href={source.src}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg bg-orange px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange/90"
          >
            Voir la vidéo ↗
          </a>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`${width} overflow-hidden rounded-2xl border border-light-gray bg-navy ${className}`}
      style={{ aspectRatio: ratio }}
    >
      {source.kind === "file" ? (
        <video
          controls
          playsInline
          // « none » : aucun octet de vidéo n'est téléchargé avant un clic.
          // Déterminant pour les visiteurs en données mobiles.
          preload="none"
          poster={project.coverImage}
          className="h-full w-full object-cover"
        >
          <source src={source.src} />
          <a href={source.src}>Télécharger la vidéo</a>
        </video>
      ) : (
        <iframe
          src={source.src}
          title={`${source.title} — ${project.name}`}
          loading="lazy"
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="h-full w-full border-0"
        />
      )}
    </div>
  );
}
