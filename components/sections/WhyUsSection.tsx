import { Section } from "@/components/layout/Section";

const advantages = [
  {
    number: "01",
    title: "Un objectif, pas une vidéo",
    description:
      "Chaque production part de ce que vous cherchez à obtenir : des ventes, de la notoriété, des candidatures. Le format découle de l'objectif, jamais l'inverse.",
  },
  {
    number: "02",
    title: "Pensé pour la plateforme",
    description:
      "Une vidéo qui fonctionne sur TikTok n'est pas celle qui fonctionne en télévision. Nous cadrons, montons et rythmons pour l'endroit où elle sera vue.",
  },
  {
    number: "03",
    title: "Plusieurs angles, pas un seul",
    description:
      "Une seule vidéo, c'est un pari. Nous livrons plusieurs accroches et variantes d'une même campagne, pour que vous testiez ce qui marche au lieu de le deviner.",
  },
  {
    number: "04",
    title: "Livré prêt à diffuser",
    description:
      "Vous recevez les déclinaisons aux bons ratios, sous-titrées et exportées aux normes de chaque support. Plus rien à retoucher avant publication.",
  },
];

export function WhyUsSection() {
  return (
    <Section tone="neutral">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange">
          Notre approche
        </p>
        <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
          Une belle image ne suffit pas.
        </h2>
      </div>

      <div className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2">
        {advantages.map((advantage) => (
          <div key={advantage.number} className="border-t border-navy/10 pt-5">
            <span className="font-mono text-xs font-semibold text-orange">
              {advantage.number}
            </span>
            <h3 className="mt-2 text-lg font-semibold text-navy">
              {advantage.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-gray">
              {advantage.description}
            </p>
          </div>
        ))}
      </div>
    </Section>
  );
}
