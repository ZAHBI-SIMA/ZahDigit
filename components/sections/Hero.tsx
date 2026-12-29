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
              href="/#prestations"
              variant="secondary"
              size="lg"
              className="text-white"
            >
              Voir nos prestations
            </Button>
          </div>

          {/* Ombre portée plutôt qu'un voile : cette bande se termine sur
              l'écran allumé de la photo, où le texte blanc tombait à
              2,08:1 (seuil WCAG : 4,5:1). Le halo sombre rend les lettres
              lisibles sans assombrir l'image. */}
          <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-white/10 pt-8 [text-shadow:0_1px_4px_rgba(16,24,36,0.95)]">
            {heroStats.map((stat) => (
              <div key={stat.label}>
                <dt className="text-[0.7rem] font-semibold uppercase tracking-wider text-white/70">
                  {stat.label}
                </dt>
                <dd className="mt-1.5 text-sm font-medium text-white">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Vitrine : trois productions réelles, dans les trois formats que
            la bande de statistiques annonce — 9:16, 1:1, 16:9. Le paysage
            occupe la pleine largeur au-dessus ; dessous, les deux autres
            alignées par le bas, la verticale dépassant en haut. La
            différence de format se lit d'un coup d'œil, sans légende. */}
        <div className="relative mx-auto w-full max-w-[21rem] sm:max-w-[24rem] lg:mr-0">
          <div className="mb-3 sm:mb-4">
            <HeroVideo
              src="/videos/hero-paysage.mp4"
              poster="/videos/hero-paysage-poster.jpg"
              badge="Pub · 16:9"
              ratio="16/9"
              label="Exemple de publicité parfum réalisée par ZahDigit, format paysage"
            />
          </div>
          <div className="grid grid-cols-2 items-end gap-3 sm:gap-4">
            <HeroVideo
              src="/videos/hero-ugc.mp4"
              poster="/videos/hero-ugc-poster.jpg"
              badge="UGC · 9:16"
              ratio="9/16"
              label="Exemple de contenu UGC produit par ZahDigit"
            />
            <HeroVideo
              src="/videos/hero-sac.mp4"
              poster="/videos/hero-sac-poster.jpg"
              badge="Pub · 1:1"
              ratio="1/1"
              label="Exemple de publicité produit tournée par ZahDigit"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
