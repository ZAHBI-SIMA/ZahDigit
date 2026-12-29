import { JsonLd } from "@/components/seo/JsonLd";
import { catalogueServicesJsonLd, filAriane } from "@/lib/seo/json-ld";
import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { Section } from "@/components/layout/Section";
import { ServiceCard } from "@/components/cards/ServiceCard";
import { MethodSection } from "@/components/sections/MethodSection";
import { TechStackSection } from "@/components/sections/TechStackSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { FaqSection } from "@/components/sections/FaqSection";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";
import { services } from "@/content/services";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Publicité vidéo, contenu UGC, motion design et contenu réseaux sociaux : les prestations de production vidéo de ZahDigit à Abidjan.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <>
      <JsonLd data={catalogueServicesJsonLd()} />
      <JsonLd
        data={filAriane([
          { nom: "Accueil", chemin: "/" },
          { nom: "Services", chemin: "/services" },
        ])}
      />
      <PageHero
        eyebrow="Nos services"
        title="De l'idée au fichier prêt à diffuser."
        description="Écriture, tournage, montage et déclinaison des formats. Chaque prestation part d'un objectif commercial, pas d'une intention esthétique."
        breadcrumb={[{ label: "Accueil", href: "/" }, { label: "Services" }]}
      />

      <Section tone="light">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold text-navy sm:text-4xl">
            De la publicité produit au site vitrine.
          </h2>
        </div>
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <ServiceCard key={service.slug} service={service} />
          ))}
        </div>
      </Section>

      <MethodSection title="Notre approche pour chaque projet." />
      <TechStackSection />
      <ProjectsSection />
      <FaqSection />
      <FinalCtaSection />
    </>
  );
}
