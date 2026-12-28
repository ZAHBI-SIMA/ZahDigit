import { Section } from "@/components/layout/Section";
import { Button } from "@/components/ui/Button";
import { siteConfig } from "@/lib/site-config";

export function FinalCtaSection() {
  return (
    <Section tone="accent">
      <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
        <div>
          <h2 className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
            Parlons de votre prochaine campagne.
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-white/90">
            Décrivez votre objectif et votre budget : nous revenons vers vous
            avec une proposition de format, un planning et une estimation
            chiffrée.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
          <Button
            href="/contact"
            size="lg"
            className="bg-white text-orange hover:bg-white/90"
          >
            Demander un devis →
          </Button>
          <Button
            href={`tel:${siteConfig.phoneHref}`}
            variant="secondary"
            size="lg"
            className="border-white/40 text-white hover:bg-white/10"
          >
            {siteConfig.phone}
          </Button>
        </div>
      </div>
    </Section>
  );
}
