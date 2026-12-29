import { JsonLd } from "@/components/seo/JsonLd";
import { filAriane } from "@/lib/seo/json-ld";
import type { Metadata } from "next";
import { metadonneesPage } from "@/lib/seo/metadata";
import { PageHero } from "@/components/sections/PageHero";
import { Section } from "@/components/layout/Section";
import { ProjectCard } from "@/components/cards/ProjectCard";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";
import { getPublishedProjects } from "@/lib/db/projects";

export const metadata: Metadata = metadonneesPage({
  titre: "Réalisations",
  description:
    "Publicités, contenus UGC et vidéos de marque produits par ZahDigit à Abidjan. Formats verticaux, carrés et paysage, pour les réseaux et la télévision.",
  chemin: "/realisations",
});

export default async function RealisationsPage() {
  const { video, digital } = await getPublishedProjects();
  const projects = [...video, ...digital];

  return (
    <>
      <JsonLd
        data={filAriane([
          { nom: "Accueil", chemin: "/" },
          { nom: "Réalisations", chemin: "/realisations" },
        ])}
      />
      <PageHero
        eyebrow="Réalisations"
        title="Nos dernières productions."
        description="Une sélection de publicités, de contenus UGC et de vidéos de marque livrés à nos clients."
        breadcrumb={[{ label: "Accueil", href: "/" }, { label: "Réalisations" }]}
      />

      <Section tone="light">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      </Section>

      <FinalCtaSection />
    </>
  );
}
