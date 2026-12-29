import { Section } from "@/components/layout/Section";
import { Accordion } from "@/components/ui/Accordion";
import { faqItems } from "@/content/faq";

/**
 * `showHeading` à false sur la page /faq : son en-tête annonce déjà le
 * sujet, et deux titres « Questions fréquentes » l'un sous l'autre
 * feraient bégayer la page. Même procédé que PricingSection sur /tarifs.
 */
export function FaqSection({ showHeading = true }: { showHeading?: boolean }) {
  return (
    <Section tone="light">
      {showHeading && (
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold text-navy sm:text-4xl">
            Questions fréquentes
          </h2>
        </div>
      )}
      <div className={`mx-auto max-w-2xl${showHeading ? " mt-12" : ""}`}>
        <Accordion items={faqItems} />
      </div>
    </Section>
  );
}
