import { Section } from "@/components/layout/Section";
import { ArticleCard } from "@/components/cards/ArticleCard";
import { Button } from "@/components/ui/Button";
import type { BlogPost } from "@/lib/db/blog-types";

/**
 * Les trois articles les plus récents, sur l'accueil.
 *
 * Le composant ne lit pas la base lui-même : la page lui passe les
 * articles. C'est ce qui permet de l'afficher ailleurs plus tard sans
 * déclencher une seconde requête, et de le tester sans base.
 *
 * Aucun article, aucune section. Un blog vide annoncé par un titre
 * « Nos derniers articles » suivi du vide dessert la page d'accueil
 * plus qu'il ne l'enrichit.
 */
export function BlogSection({ articles }: { articles: BlogPost[] }) {
  if (articles.length === 0) return null;

  return (
    <Section id="blog" tone="neutral">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange">
            Le blog
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
            Ce que nous apprenons en tournant.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-gray">
            Formats qui convertissent, budgets réalistes, erreurs à éviter :
            nos retours d&apos;expérience sur la vidéo publicitaire en Côte
            d&apos;Ivoire.
          </p>
        </div>

        <Button href="/blog" variant="secondary">
          Tous les articles →
        </Button>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => (
          <ArticleCard key={article.slug} article={article} />
        ))}
      </div>
    </Section>
  );
}
