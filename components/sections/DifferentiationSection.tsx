import { Section } from "@/components/layout/Section";

const pillars = [
  {
    title: "Écriture",
    description:
      "Un message clair avant la première image. Sans intention, le meilleur plan ne sert à rien.",
  },
  {
    title: "Production",
    description:
      "Scènes créées, voix off et montage rythmé, sans les délais ni le coût d'un tournage.",
  },
  {
    title: "Diffusion",
    description:
      "Déclinaisons par plateforme et formats optimisés, pour que la vidéo travaille là où elle est vue.",
  },
];

export function DifferentiationSection() {
  return (
    <Section tone="dark">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange">
            Ce qui fait la différence
          </p>
          <h2 className="mt-3 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
            Une vidéo se juge à ce qu&apos;elle déclenche.
          </h2>
          <p className="mt-5 text-base leading-relaxed text-white/70">
            Beaucoup de contenus sont bien filmés et ne produisent rien. Nous
            construisons chaque production autour d&apos;une action attendue du
            spectateur : acheter, s&apos;abonner, appeler, se déplacer.
          </p>
        </div>

        <div className="grid gap-px overflow-hidden rounded-2xl bg-white/10 sm:grid-cols-3">
          {pillars.map((pillar) => (
            <div key={pillar.title} className="bg-navy p-6">
              <h3 className="text-base font-semibold text-orange">
                {pillar.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-white/70">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
