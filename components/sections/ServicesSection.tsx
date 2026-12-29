import { Section } from "@/components/layout/Section";
import { ServiceCard } from "@/components/cards/ServiceCard";
import { primaryServices } from "@/content/services";

export function ServicesSection() {
  return (
    // L'ancre remplace l'ancienne page /services : les liens « voir nos
    // prestations » mènent ici, et /services y est redirigé.
    <Section id="prestations" tone="light">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange">
          Nos prestations
        </p>
        <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
          Chaque objectif a son format.
        </h2>
        <p className="mt-4 text-base leading-relaxed text-gray">
          Lancer un produit, occuper les réseaux ou installer votre image ne
          demandent ni le même message, ni le même format. Nous produisons la
          vidéo adaptée à ce que vous cherchez à obtenir.
        </p>
      </div>

      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {primaryServices.map((service) => (
          <ServiceCard key={service.slug} service={service} />
        ))}
      </div>
    </Section>
  );
}
