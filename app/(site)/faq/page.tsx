import type { Metadata } from "next";
import { metadonneesPage } from "@/lib/seo/metadata";
import { JsonLd } from "@/components/seo/JsonLd";
import { faqJsonLd, filAriane } from "@/lib/seo/json-ld";
import { PageHero } from "@/components/sections/PageHero";
import { Section } from "@/components/layout/Section";
import { FaqSection } from "@/components/sections/FaqSection";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";
import { Button } from "@/components/ui/Button";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = metadonneesPage({
  titre: "Questions fréquentes",
  description:
    "Délais, corrections, formats livrés, différence entre UGC et publicité : les réponses aux questions que posent les marques avant une production vidéo.",
  chemin: "/faq",
});

/**
 * Page des questions fréquentes.
 *
 * Elle porte le balisage FAQPage, qui vivait jusqu'ici sur l'accueil
 * alors que l'accueil n'affiche aucune question. Google demande que le
 * contenu déclaré soit visible sur la page qui le déclare : le balisage
 * suit donc les questions, il ne les précède pas.
 */
export default function FaqPage() {
  return (
    <>
      <JsonLd data={faqJsonLd()} />
      <JsonLd
        data={filAriane([
          { nom: "Accueil", chemin: "/" },
          { nom: "FAQ", chemin: "/faq" },
        ])}
      />

      <PageHero
        eyebrow="Questions fréquentes"
        title="Les réponses avant la première question."
        description="Délais, corrections, formats, périmètre d'intervention : ce que les marques nous demandent le plus souvent, répondu une fois pour toutes."
        breadcrumb={[
          { label: "Accueil", href: "/" },
          { label: "FAQ", href: "/faq" },
        ]}
      />

      <FaqSection showHeading={false} />

      <Section tone="neutral">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold text-navy sm:text-3xl">
            Votre question n&apos;est pas là ?
          </h2>
          <p className="mt-4 text-base leading-relaxed text-gray">
            Décrivez votre projet en quelques lignes : nous répondons sous 24
            heures ouvrées, avec une recommandation de format et un prix, pas
            une plaquette.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Button href="/contact" size="lg">
              Poser votre question →
            </Button>
            <Button href="/tarifs" variant="secondary" size="lg">
              Voir les forfaits
            </Button>
          </div>
          <p className="mt-6 text-sm text-gray">
            Ou directement par courriel :{" "}
            <a
              href={`mailto:${siteConfig.email}`}
              className="font-medium text-navy underline underline-offset-4 hover:text-orange"
            >
              {siteConfig.email}
            </a>
          </p>
        </div>
      </Section>

      <FinalCtaSection />
    </>
  );
}
