import { JsonLd } from "@/components/seo/JsonLd";
import { faqJsonLd } from "@/lib/seo/json-ld";
import { Hero } from "@/components/sections/Hero";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { WhyUsSection } from "@/components/sections/WhyUsSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { PricingSection } from "@/components/sections/PricingSection";
import { MethodSection } from "@/components/sections/MethodSection";
import { DifferentiationSection } from "@/components/sections/DifferentiationSection";
import { InsuranceCtaSection } from "@/components/sections/InsuranceCtaSection";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";
import { getPublishedProjects } from "@/lib/db/projects";

export default async function Home() {
  const { video: videoPublies } = await getPublishedProjects();

  return (
    <>
      <JsonLd data={faqJsonLd()} />
      <Hero />
      <ServicesSection />
      <WhyUsSection />
      <ProjectsSection projects={videoPublies} />
      <PricingSection />
      <MethodSection />
      <InsuranceCtaSection />
      <DifferentiationSection />
      <FinalCtaSection />
    </>
  );
}
