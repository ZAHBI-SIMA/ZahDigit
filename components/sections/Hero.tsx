import { Button } from "@/components/ui/Button";
import { Container } from "@/components/layout/Container";
import { HeroVideo } from "@/components/media/HeroVideo";

const heroStats = [
  { label: "Formats", value: "9:16 · 1:1 · 16:9" },
  { label: "À partir de", value: "35 000 FCFA" },
  { label: "Livraison", value: "Prête à diffuser" },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-navy">
      {/* Photo de fond : poste d'étalonnage, l'étape « Montage & voix »
          de la méthode. Décorative, donc alt vide et aria-hidden.

          <img> et non next/image, volontairement : l'image est déjà
          pré-optimisée (WebP, 61 Ko en 1920px, 22 Ko en 960px, srcSet),
          donc l'optimiseur de Next n'apporterait rien — mais il
          dépendrait de sharp au runtime, ce qui est risqué sur
          l'hébergement Hostinger (glibc ancienne, déjà à l'origine du
          passage du build à --webpack). Une image de fond absente
          casserait le hero entier. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/hero-bg-studio.webp"
        srcSet="/hero-bg-studio-sm.webp 960w, /hero-bg-studio.webp 1920w"
        sizes="100vw"
        alt=""
        aria-hidden="true"
        loading="eager"
        fetchPriority="high"
        decoding="async"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />
      {/* Voile dégradé : garantit le contraste du texte à gauche tout en
          laissant respirer la lumière de l'image à droite. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-navy via-navy/90 to-navy/75"
      />
      {/* Halo orange : point chaud unique, évite l'aplat navy monotone */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-1/4 h-[32rem] w-[32rem] rounded-full bg-orange/15 blur-[120px]"
      />

      <Container className="relative grid items-center gap-14 py-20 sm:py-28 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-orange">
            Production vidéo · Abidjan
          </p>

          <h1 className="mt-7 text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
            Des vidéos qui font
            <span className="text-orange"> vendre</span>, pas seulement
            regarder.
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
            Agence de production de publicités et de contenus UGC en Côte
            d&apos;Ivoire. Nous écrivons, créons et montons les vidéos qui
            portent vos campagnes — plusieurs angles testables, livrés en
            quelques jours.
          </p>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button href="/contact" size="lg">
              Demander un devis →
            </Button>
            <Button
              href="/services"
              variant="secondary"
              size="lg"
              className="text-white"
            >
              Voir nos prestations
            </Button>
          </div>

          <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-white/10 pt-8">
            {heroStats.map((stat) => (
              <div key={stat.label}>
                <dt className="text-[0.7rem] font-semibold uppercase tracking-wider text-white/40">
                  {stat.label}
                </dt>
                <dd className="mt-1.5 text-sm font-medium text-white">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Vitrine : une production réelle plutôt qu'un emplacement vide */}
        <div className="relative mx-auto w-full max-w-[17rem] sm:max-w-[19rem] lg:mr-0">
          {/* Cadre décalé : garde le rappel de planche de storyboard */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-4 -top-4 hidden aspect-[9/16] w-full rounded-2xl border border-white/10 lg:block"
          />
          <HeroVideo />
        </div>
      </Container>
    </section>
  );
}
