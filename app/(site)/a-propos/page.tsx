import { JsonLd } from "@/components/seo/JsonLd";
import { filAriane } from "@/lib/seo/json-ld";
import type { Metadata } from "next";
import { metadonneesPage } from "@/lib/seo/metadata";
import { PageHero } from "@/components/sections/PageHero";
import { Section } from "@/components/layout/Section";
import { ServiceCard } from "@/components/cards/ServiceCard";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";
import { services } from "@/content/services";

export const metadata: Metadata = metadonneesPage({
  titre: "À propos",
  description:
    "Studio de production vidéo basé à Abidjan. Notre façon de travailler, nos formats de prédilection et les marques ivoiriennes que nous accompagnons.",
  chemin: "/a-propos",
});

/**
 * Engagements tenables, volontairement sans chiffre.
 *
 * Un prospect vérifie les chiffres qu'on lui annonce ; une promesse de
 * méthode, elle, se constate au premier projet. Aucune mention d'années
 * d'expérience ni de nombre de clients tant que ces données ne sont pas
 * exactes.
 */
const values = [
  {
    title: "L'objectif avant l'esthétique",
    description:
      "Une belle vidéo qui ne vend rien reste une dépense. Chaque plan sert une intention commerciale définie avant le tournage.",
  },
  {
    title: "Plusieurs angles",
    description:
      "Un même produit se raconte de plusieurs façons. Nous livrons des variantes testables plutôt qu'une version unique à défendre.",
  },
  {
    title: "Prête à diffuser",
    description:
      "Formats, sous-titres et déclinaisons livrés aux dimensions de chaque plateforme. Rien à retoucher avant publication.",
  },
  {
    title: "Des droits clairs",
    description:
      "Ce que vous pouvez diffuser, où et pendant combien de temps, est écrit noir sur blanc avant le premier tournage.",
  },
];

const pillars = [
  {
    title: "Comprendre",
    description:
      "À qui la vidéo s'adresse, ce qu'elle doit déclencher, et sur quelle plateforme elle sera vue.",
  },
  {
    title: "Tourner",
    description:
      "Scripts, cadrage, lumière et direction. La préparation évite les reprises coûteuses.",
  },
  {
    title: "Décliner",
    description:
      "Montage, voix, sous-titres, puis adaptation aux formats vertical, carré et horizontal.",
  },
];

export default function AProposPage() {
  return (
    <>
      <JsonLd
        data={filAriane([
          { nom: "Accueil", chemin: "/" },
          { nom: "À propos", chemin: "/a-propos" },
        ])}
      />
      <PageHero
        eyebrow="À propos"
        title="Des vidéos conçues pour vendre, pas pour décorer."
        description="Nous produisons des publicités et des contenus UGC pour les marques ivoiriennes : de l'écriture du script à la livraison des formats, avec un objectif commercial posé dès le départ."
        breadcrumb={[{ label: "Accueil", href: "/" }, { label: "À propos" }]}
      />

      <Section tone="light">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold text-navy sm:text-3xl">Notre mission</h2>
            <p className="mt-4 text-base leading-relaxed text-gray">
              Donner aux marques ivoiriennes des vidéos qui tiennent la
              comparaison avec les campagnes internationales, sans leurs
              budgets ni leurs délais. Publicités produit, contenus UGC,
              formats réseaux sociaux : des images pensées pour convertir,
              livrées prêtes à diffuser.
            </p>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-navy sm:text-3xl">Notre vision</h2>
            <p className="mt-4 text-base leading-relaxed text-gray">
              Qu&apos;une entreprise à Abidjan n&apos;ait plus à choisir entre une
              vidéo bâclée et une production hors de prix. Nous voulons être
              le partenaire qui transforme un budget publicitaire en chiffre
              d&apos;affaires mesurable, campagne après campagne.
            </p>
          </div>
        </div>
      </Section>

      <Section tone="neutral">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold text-navy sm:text-4xl">Notre approche</h2>
          <p className="mt-4 text-base leading-relaxed text-gray">
            Trois temps, toujours les mêmes, parce qu&apos;ils évitent la
            reprise de tournage — le poste qui fait déraper un budget.
          </p>
        </div>
        <div className="mt-14 grid gap-8 sm:grid-cols-3">
          {pillars.map((pillar) => (
            <div key={pillar.title} className="text-center">
              <h3 className="text-lg font-semibold text-orange">{pillar.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-gray">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="light">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold text-navy sm:text-4xl">
            Nos engagements
          </h2>
        </div>
        <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((value) => (
            <div key={value.title}>
              <h3 className="text-lg font-semibold text-navy">{value.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-gray">
                {value.description}
              </p>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="neutral">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold text-navy sm:text-4xl">Nos prestations</h2>
        </div>
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <ServiceCard key={service.slug} service={service} />
          ))}
        </div>
      </Section>

      <Section tone="light">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold text-navy sm:text-4xl">Notre équipe</h2>
          <p className="mt-4 text-base leading-relaxed text-gray">
            Écriture, réalisation, cadrage, montage et motion design réunis
            sous un même toit. Un seul interlocuteur du brief à la livraison,
            sans chaîne de sous-traitance qui allonge les délais.
          </p>
        </div>
      </Section>

      <FinalCtaSection />
    </>
  );
}
