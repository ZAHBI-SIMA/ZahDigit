import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { metadonneesPage } from "@/lib/seo/metadata";
import { JsonLd } from "@/components/seo/JsonLd";
import { articleJsonLd, filAriane } from "@/lib/seo/json-ld";
import { PageHero } from "@/components/sections/PageHero";
import { Section } from "@/components/layout/Section";
import { ArticleCard } from "@/components/cards/ArticleCard";
import { CommentForm } from "@/components/forms/CommentForm";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";
import { markdownVersHtml, tempsDeLecture } from "@/lib/blog/markdown";
import {
  articlePublieParSlug,
  commentairesApprouves,
  dateLisible,
  listerArticlesPublies,
} from "@/lib/db/blog";

/**
 * Chaque article est rendu à sa première visite puis servi depuis le
 * cache. L'approbation d'un commentaire appelle revalidatePath sur
 * l'article concerné : il apparaît sans attendre l'expiration.
 */
export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await articlePublieParSlug(slug);
  if (!article) return {};

  return metadonneesPage({
    titre: article.title,
    description: article.excerpt,
    chemin: `/blog/${article.slug}`,
    image: article.coverImage ?? undefined,
  });
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await articlePublieParSlug(slug);
  if (!article) notFound();

  // Les deux requêtes sont indépendantes : les lancer ensemble évite
  // d'attendre la première pour commencer la seconde.
  const [commentaires, tousLesArticles] = await Promise.all([
    commentairesApprouves(article.id),
    listerArticlesPublies(4),
  ]);

  const aLire = tousLesArticles.filter((a) => a.slug !== article.slug).slice(0, 3);
  const corps = markdownVersHtml(article.content);

  return (
    <>
      <JsonLd data={articleJsonLd(article)} />
      <JsonLd
        data={filAriane([
          { nom: "Accueil", chemin: "/" },
          { nom: "Blog", chemin: "/blog" },
          { nom: article.title, chemin: `/blog/${article.slug}` },
        ])}
      />

      <PageHero
        eyebrow={article.category}
        title={article.title}
        description={article.excerpt}
        breadcrumb={[
          { label: "Accueil", href: "/" },
          { label: "Blog", href: "/blog" },
          { label: article.title, href: `/blog/${article.slug}` },
        ]}
      >
        <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/70">
          <span>{article.author}</span>
          {article.publishedAt && (
            <>
              <span aria-hidden="true">·</span>
              <time dateTime={article.publishedAt}>
                {dateLisible(article.publishedAt)}
              </time>
            </>
          )}
          <span aria-hidden="true">·</span>
          <span>{tempsDeLecture(article.content)} min de lecture</span>
        </p>
      </PageHero>

      <Section tone="light">
        <article className="mx-auto max-w-3xl">
          {article.coverImage && (
            <figure className="mb-10 overflow-hidden rounded-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={article.coverImage}
                alt={article.coverAlt ?? ""}
                className="w-full object-cover"
              />
              {article.coverAlt && (
                <figcaption className="mt-3 text-center text-xs text-gray">
                  {article.coverAlt}
                </figcaption>
              )}
            </figure>
          )}

          {/* Le HTML vient de markdownVersHtml, qui échappe la source et
              n'écrit que ses propres balises : aucune balise de
              l'article ne peut en sortir. Voir lib/blog/markdown.ts. */}
          <div dangerouslySetInnerHTML={{ __html: corps }} />
        </article>
      </Section>

      <Section tone="neutral">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-2xl font-bold text-navy sm:text-3xl">
            {commentaires.length === 0
              ? "Commentaires"
              : commentaires.length === 1
                ? "1 commentaire"
                : `${commentaires.length} commentaires`}
          </h2>

          {commentaires.length > 0 && (
            <ul className="mt-8 space-y-5">
              {commentaires.map((commentaire) => (
                <li
                  key={commentaire.id}
                  className="rounded-2xl border border-light-gray bg-white p-6"
                >
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-semibold text-navy">
                      {commentaire.authorName}
                    </span>
                    <time
                      dateTime={commentaire.createdAt}
                      className="text-xs text-gray"
                    >
                      {dateLisible(commentaire.createdAt)}
                    </time>
                  </div>
                  {/* whitespace-pre-line : les retours à la ligne du
                      visiteur comptent, mais son texte reste du texte —
                      jamais interprété comme du balisage. */}
                  <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-gray">
                    {commentaire.body}
                  </p>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-10 rounded-2xl border border-light-gray bg-white p-6 sm:p-8">
            <h3 className="text-lg font-bold text-navy">Laisser un commentaire</h3>
            <p className="mt-2 text-sm leading-relaxed text-gray">
              Les commentaires sont relus avant publication. Le vôtre
              apparaîtra une fois validé.
            </p>
            <div className="mt-6">
              <CommentForm postId={article.id} />
            </div>
          </div>
        </div>
      </Section>

      {aLire.length > 0 && (
        <Section tone="light">
          <h2 className="text-2xl font-bold text-navy sm:text-3xl">
            À lire également
          </h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {aLire.map((autre) => (
              <ArticleCard key={autre.slug} article={autre} />
            ))}
          </div>
        </Section>
      )}

      <FinalCtaSection />
    </>
  );
}
