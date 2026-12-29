import type { Metadata } from "next";
import { metadonneesPage } from "@/lib/seo/metadata";
import { JsonLd } from "@/components/seo/JsonLd";
import { catalogueServicesJsonLd } from "@/lib/seo/json-ld";
import { Hero } from "@/components/sections/Hero";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { WhyUsSection } from "@/components/sections/WhyUsSection";
import { PricingSection } from "@/components/sections/PricingSection";
import { MethodSection } from "@/components/sections/MethodSection";
import { DifferentiationSection } from "@/components/sections/DifferentiationSection";
import { InsuranceCtaSection } from "@/components/sections/InsuranceCtaSection";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";

/**
 * L'accueil héritait tout du layout racine. C'était correct pour le
 * titre, mais son openGraph pointait sur l'URL du site sans la décrire
 * comme une page : le partage fonctionnait par accident. On l'énonce.
 */
export const metadata: Metadata = metadonneesPage({
  titre: "Agence de production vidéo & UGC à Abidjan",
  description:
    "Publicités vidéo, contenus UGC et vidéos de marque produits à Abidjan. Du script à la livraison multi-formats, à partir de 35 000 FCFA. Devis sous 24 h.",
  chemin: "/",
});

export default function Home() {
  return (
    <>
      {/* Le catalogue décrit la section « Nos prestations » juste
          dessous. Le balisage FAQPage, lui, a suivi les questions sur
          /faq : il n'a pas sa place sur une page qui n'en affiche pas. */}
      <JsonLd data={catalogueServicesJsonLd()} />
      <Hero />
      <ServicesSection />
      <WhyUsSection />
      <PricingSection />
      <MethodSection />
      <InsuranceCtaSection />
      <DifferentiationSection />
      <FinalCtaSection />
    </>
  );
}
