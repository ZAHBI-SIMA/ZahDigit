import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { Section } from "@/components/layout/Section";
import { MethodSection } from "@/components/sections/MethodSection";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";

export const metadata: Metadata = {
  title: "Méthode",
  description:
    "Brief, scripts, tournage, montage, livraison : les cinq étapes d'une production vidéo chez ZahDigit, avec un livrable identifié à chacune.",
  alternates: { canonical: "/methode" },
};

const principles = ["Design", "UX", "Technologie", "SEO", "Conversion"];

export default function MethodePage() {
  return (
    <>
      <PageHero
        eyebrow="Notre méthode"
        title="Cinq étapes, aucune mauvaise surprise."
        description="Du brief à la livraison, chaque étape a son livrable et sa validation. Vous savez à tout moment où en est votre vidéo, et ce qu'il reste à faire."
        breadcrumb={[{ label: "Accueil", href: "/" }, { label: "Méthode" }]}
      />

      <MethodSection title="Le détail de chaque étape." />

      <Section tone="dark">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-2xl font-bold sm:text-3xl">Notre principe directeur</h2>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-4 gap-y-3 text-lg font-semibold sm:text-xl">
            {principles.map((principle, index) => (
              <span key={principle} className="flex items-center gap-4">
                <span className="text-white">{principle}</span>
                {index < principles.length - 1 && (
                  <span className="text-orange" aria-hidden="true">+</span>
                )}
              </span>
            ))}
          </div>
          <p className="mt-8 text-2xl font-bold text-orange sm:text-3xl">
            = Une vidéo qui fait vendre
          </p>
        </div>
      </Section>

      <FinalCtaSection />
    </>
  );
}
