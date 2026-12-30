import type { Metadata } from "next";
import { metadonneesPage } from "@/lib/seo/metadata";
import { JsonLd } from "@/components/seo/JsonLd";
import { filAriane } from "@/lib/seo/json-ld";
import { PageHero } from "@/components/sections/PageHero";
import { Section } from "@/components/layout/Section";
import { ArticleCard } from "@/components/cards/ArticleCard";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";
import { Button } from "@/components/ui/Button";
import { listerArticlesPublies } from "@/lib/db/blog";

export const metadata: Metadata = metadonneesPage({
  titre: "Blog",
  description:
    "Conseils et retours d'expérience sur la production vidéo publicitaire et l'UGC en Côte d'Ivoire : formats, budgets, diffusion et mesure des campagnes.",
  chemin: "/blog",
});

/**
 * Pré-rendue puis régénérée, comme l'accueil. Les actions admin
 * invalident cette page à chaque création, modification ou suppression,
 * donc le délai ne retarde jamais une publication.
 */
export const revalidate = 300;

export default async function BlogPage() {
  const articles = await listerArticlesPublies();

  return (
    <>
      <JsonLd
        data={filAriane([
          { nom: "Accueil", chemin: "/" },
          { nom: "Blog", chemin: "/blog" },
        ])}
      />

      <PageHero
        eyebrow="Blog"
        title="Ce que nous apprenons en tournant."
        description="Formats qui convertissent, budgets réalistes, erreurs à éviter : nos retours d'expérience sur la vidéo publicitaire en Côte d'Ivoire."
        breadcrumb={[
          { label: "Accueil", href: "/" },
          { label: "Blog", href: "/blog" },
        ]}
      />

      <Section tone="light">
        {articles.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <ArticleCard key={article.slug} article={article} />
            ))}
          </div>
        ) : (
          /* Un message franc plutôt qu'une grille vide : le visiteur
             comprend qu'il n'y a rien à lire, pas que la page a échoué. */
          <div className="mx-auto max-w-xl rounded-2xl border border-light-gray bg-light-gray/40 px-8 py-14 text-center">
            <h2 className="text-xl font-bold text-navy">
              Les premiers articles arrivent.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-gray">
              Nous préparons nos retours d&apos;expérience sur la production
              vidéo. En attendant, parlons directement de votre projet.
            </p>
            <div className="mt-7">
              <Button href="/contact" size="lg">
                Demander un devis →
              </Button>
            </div>
          </div>
        )}
      </Section>

      <FinalCtaSection />
    </>
  );
}
