import { Section } from "@/components/layout/Section";
import { Button } from "@/components/ui/Button";
import { pricingPlans, pricingAddOn, formatPrice } from "@/content/offres";

export function PricingSection({
  /**
   * L'en-tête introduit les formules sur la page d'accueil, où rien ne
   * les annonce. Sur la page Tarifs, le titre de page le fait déjà :
   * l'afficher donnerait deux en-têtes qui disent la même chose.
   */
  showHeading = true,
}: {
  showHeading?: boolean;
} = {}) {
  return (
    <Section tone="light" id="tarifs">
      {showHeading && (
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange">
          Nos formules
        </p>
        <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
          Des tarifs clairs, annoncés d&apos;avance.
        </h2>
        <p className="mt-4 text-base leading-relaxed text-gray">
          Choisissez le volume de production adapté à votre rythme de
          campagne. Chaque formule inclut les scripts, le montage et les
          sous-titres.
        </p>
      </div>
      )}

      <div
        className={[
          "grid items-start gap-6 lg:grid-cols-3",
          showHeading ? "mt-12" : "",
        ].join(" ")}
      >
        {pricingPlans.map((plan) => {
          const featured = plan.slug === "growth";

          return (
            <div
              key={plan.slug}
              className={[
                "relative flex h-full flex-col rounded-2xl p-7",
                featured
                  ? "bg-navy text-white shadow-[0_20px_60px_-20px_rgba(31,46,66,0.45)] lg:-mt-4 lg:pb-9 lg:pt-11"
                  : "border border-light-gray bg-white",
              ].join(" ")}
            >
              {plan.badge && (
                <span
                  className={[
                    "absolute -top-3 left-7 rounded-full px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-wider",
                    featured
                      ? "bg-orange text-white"
                      : "border border-light-gray bg-white text-navy/60",
                  ].join(" ")}
                >
                  {plan.badge}
                </span>
              )}

              <h3
                className={[
                  "text-sm font-semibold uppercase tracking-wider",
                  featured ? "text-orange" : "text-navy/50",
                ].join(" ")}
              >
                {plan.name}
              </h3>
              <p
                className={[
                  "mt-1 text-lg font-semibold",
                  featured ? "text-white" : "text-navy",
                ].join(" ")}
              >
                {plan.subtitle}
              </p>

              <p
                className={[
                  "mt-5 text-3xl font-bold tracking-tight",
                  featured ? "text-white" : "text-navy",
                ].join(" ")}
              >
                {formatPrice(plan.price)}
              </p>

              <p
                className={[
                  "mt-3 text-sm leading-relaxed",
                  featured ? "text-white/70" : "text-gray",
                ].join(" ")}
              >
                {plan.audience}
              </p>

              <ul
                className={[
                  "mt-6 flex-1 space-y-2.5 border-t pt-6 text-sm",
                  featured ? "border-white/15" : "border-light-gray",
                ].join(" ")}
              >
                {plan.features.map((feature) => (
                  <li key={feature} className="flex gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-[0.35rem] h-1.5 w-1.5 shrink-0 rounded-full bg-orange"
                    />
                    <span className={featured ? "text-white/85" : "text-navy/80"}>
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>

              <Button
                // Le forfait voyage dans l'URL : le formulaire le
                // pré-sélectionne, le prospect n'a pas à le retrouver.
                href={`/contact?forfait=${plan.slug}`}
                size="md"
                variant={featured ? "primary" : "secondary"}
                className="mt-7 w-full"
              >
                Choisir {plan.name}
              </Button>
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-dashed border-navy/15 p-6">
        <div className="max-w-xl">
          <h3 className="text-base font-semibold text-navy">
            Option complémentaire — {pricingAddOn.name}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-gray">
            {pricingAddOn.description}
          </p>
        </div>
        <span className="rounded-full bg-light-gray px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-navy/70">
          {pricingAddOn.note}
        </span>
      </div>
    </Section>
  );
}
