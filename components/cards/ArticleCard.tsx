import Link from "next/link";
import type { BlogPost } from "@/lib/db/blog-types";
import { dateLisible } from "@/lib/db/blog-types";
import { tempsDeLecture } from "@/lib/blog/markdown";

/**
 * Carte d'un article dans une liste.
 *
 * L'image de couverture est optionnelle : plutôt qu'un cadre vide ou
 * une image générique, la carte se replie sur une bande colorée portant
 * la catégorie. Une vignette grise sur trois cartes sur cinq donnerait
 * l'impression d'un site inachevé.
 */
export function ArticleCard({ article }: { article: BlogPost }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-light-gray bg-white transition-all duration-300 hover:-translate-y-1 hover:border-orange/40 hover:shadow-[0_12px_40px_-12px_rgba(31,46,66,0.25)]">
      <Link
        href={`/blog/${article.slug}`}
        className="flex h-full flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange focus-visible:ring-offset-2"
      >
        {article.coverImage ? (
          <div className="aspect-[16/9] overflow-hidden bg-light-gray">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={article.coverImage}
              alt={article.coverAlt ?? ""}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        ) : (
          <div className="flex aspect-[16/9] items-center justify-center bg-navy px-6">
            <span className="text-center text-sm font-semibold uppercase tracking-[0.18em] text-orange">
              {article.category}
            </span>
          </div>
        )}

        <div className="flex flex-1 flex-col p-6">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray">
            <span className="font-semibold uppercase tracking-wider text-orange">
              {article.category}
            </span>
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
          </div>

          <h3 className="mt-3 text-lg font-bold leading-snug text-navy transition-colors group-hover:text-orange">
            {article.title}
          </h3>

          <p className="mt-3 flex-1 text-sm leading-relaxed text-gray">
            {article.excerpt}
          </p>

          <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-navy transition-colors group-hover:text-orange">
            Lire l&apos;article
            <span
              aria-hidden="true"
              className="transition-transform group-hover:translate-x-0.5"
            >
              →
            </span>
          </span>
        </div>
      </Link>
    </article>
  );
}
