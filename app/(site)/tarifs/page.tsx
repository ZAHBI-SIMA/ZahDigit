import { JsonLd } from "@/components/seo/JsonLd";
import { filAriane } from "@/lib/seo/json-ld";
import type { Metadata } from "next";
import { metadonneesPage } from "@/lib/seo/metadata";
import { PageHero } from "@/components/sections/PageHero";
import { Section } from "@/components/layout/Section";
import { PricingSection } from "@/components/sections/PricingSection";
import { MethodSection } from "@/components/sections/MethodSection";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";
import { faqItems } from "@/content/faq";

export const metadata: Metadata = metadonneesPage({
  titre: "Tarifs et forfaits",
  description:
    "Trois forfaits de production vidéo à partir de 35 000 FCFA : 2, 5 ou 10 vidéos publicitaires, scripts, montage et sous-titres inclus. Prix annoncés d'avance.",
  chemin: "/tarifs",
});

/**
 * Ce que toute formule comprend, et ce qui en sort.
 *
 * Énoncer les limites juste sous les prix désamorce la question que le
 * prospect se pose de toute façon. Une surprise au devis coûte plus cher
 * qu'un refus immédiat.
 */
const inclus = [
  "Recherche d'angles et écriture des scripts",
  "Montage rythmé et habillage graphique",
  "Sous-titres incrustés",
  "Déclinaison aux formats des plateformes",
  "Série de corrections (voir le détail par formule)",
  "Fichiers livrés prêts à publier",
];

const surDevis = [
  "Stratégie publicitaire : audit créatif, plan de tests, analyse des performances",
  "Demandes sortant du script déjà validé",
  "Volumes supérieurs à 10 vidéos par campagne",
];

/** Questions de la FAQ qui portent sur le prix et le périmètre. */
const questionsTarifaires = [
  "Combien coûte une campagne vidéo ?",
  "Combien de corrections sont incluses ?",
  "Livrez-vous les formats adaptés à chaque plateforme ?",
];

export default function TarifsPage() {
  const faqTarifs = faqItems.filter((item) =>
    questionsTarifaires.includes(item.question),
  );

  return (
    <>
      <JsonLd
        data={filAriane([
          { nom: "Accueil", chemin: "/" },
          { nom: "Tarifs", chemin: "/tarifs" },
        ])}
      />
      <PageHero
        eyebrow="Tarifs"
        title="Le prix, avant le devis."
        description="Trois forfaits, trois volumes de production. Les scripts, le montage et les sous-titres sont compris dans chacun — le montant affiché est celui que vous payez."
        breadcrumb={[{ label: "Accueil", href: "/" }, { label: "Tarifs" }]}
      />

      <PricingSection showHeading={false} />

      <Section tone="neutral">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold text-navy sm:text-3xl">
              Compris dans chaque formule
            </h2>
            <ul className="mt-6 space-y-3 text-sm leading-relaxed text-gray">
              {inclus.map((ligne) => (
                <li key={ligne} className="flex gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-[0.45rem] h-1.5 w-1.5 shrink-0 rounded-full bg-orange"
                  />
                  <span>{ligne}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-navy sm:text-3xl">
              Fait l&apos;objet d&apos;un devis
            </h2>
            <ul className="mt-6 space-y-3 text-sm leading-relaxed text-gray">
              {surDevis.map((ligne) => (
                <li key={ligne} className="flex gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-[0.45rem] h-1.5 w-1.5 shrink-0 rounded-full bg-navy/25"
                  />
                  <span>{ligne}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 rounded-xl border border-dashed border-navy/15 p-4 text-sm leading-relaxed text-gray">
              Un besoin qui ne rentre dans aucune formule se chiffre sur
              mesure. Décrivez-le dans le formulaire : vous recevez une
              estimation, pas une relance commerciale.
            </p>
          </div>
        </div>
      </Section>

      <MethodSection title="Comment se déroule votre commande." />

      {faqTarifs.length > 0 && (
        <Section tone="light">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold text-navy sm:text-4xl">
              Questions sur les tarifs
            </h2>
          </div>
          <dl className="mx-auto mt-12 max-w-3xl divide-y divide-light-gray border-t border-light-gray">
            {faqTarifs.map((item) => (
              <div key={item.question} className="py-6">
                <dt className="text-base font-semibold text-navy">
                  {item.question}
                </dt>
                <dd className="mt-2 text-sm leading-relaxed text-gray">
                  {item.answer}
                </dd>
              </div>
            ))}
          </dl>
        </Section>
      )}

      <FinalCtaSection />
    </>
  );
}
