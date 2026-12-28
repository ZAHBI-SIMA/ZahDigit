import { Section } from "@/components/layout/Section";
import { Button } from "@/components/ui/Button";
import { ProjectCard } from "@/components/cards/ProjectCard";
import { videoProjects, type Project } from "@/content/realisations";

/**
 * Arguments de confiance affichés tant qu'aucune vidéo n'est publiée.
 * Sans portfolio, c'est cette liste qui porte la crédibilité de l'agence :
 * elle remplace la preuve visuelle par une preuve factuelle.
 *
 * TODO(human): renseigner ici 3 atouts réels et vérifiables de l'agence.
 * Garder le format { title, description }. Natures d'atouts possibles :
 * matériel détenu, expérience de l'équipe, délai de livraison garanti,
 * nombre de révisions incluses, accompagnement après livraison.
 * N'inscrire que des éléments exacts — ils seront lus par des prospects.
 */
const trustSignals: { title: string; description: string }[] = [];

export function ProjectsSection({ projects }: { projects?: Project[] }) {
  // Les réalisations viennent de la base quand elle répond. Sans prop,
  // on retombe sur celles écrites dans le code : la section reste donc
  // utilisable telle quelle, y compris hors contexte de page.
  const liste = projects ?? videoProjects;
  const hasVideos = liste.length > 0;

  return (
    <Section tone="light">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange">
            Nos productions
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
            {hasVideos
              ? "Des images faites pour performer."
              : "Les premières productions arrivent."}
          </h2>
        </div>
        {hasVideos && (
          <Button href="/realisations" variant="secondary" size="md">
            Tout voir →
          </Button>
        )}
      </div>

      {hasVideos ? (
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {liste.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      ) : (
        <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <p className="text-base leading-relaxed text-gray">
            Notre catalogue de productions se construit campagne après
            campagne. En attendant qu&apos;il soit en ligne, voici ce sur quoi
            vous pouvez compter dès le premier projet.
          </p>

          {trustSignals.length > 0 && (
            <ul className="grid gap-4 sm:grid-cols-3">
              {trustSignals.map((signal) => (
                <li
                  key={signal.title}
                  className="rounded-xl border border-light-gray bg-white p-5"
                >
                  <h3 className="text-sm font-semibold text-navy">
                    {signal.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-gray">
                    {signal.description}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </Section>
  );
}
