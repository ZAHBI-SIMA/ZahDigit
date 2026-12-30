import Link from "next/link";
import { requireAdmin } from "@/lib/auth/admin";
import { dateLisible, listerArticlesAdmin } from "@/lib/db/blog";
import { DeleteArticleButton } from "./DeleteArticleButton";

export const dynamic = "force-dynamic";

export default async function AdminBlogPage() {
  await requireAdmin();
  const articles = await listerArticlesAdmin();

  if (articles === null) {
    return (
      <div className="rounded-xl border border-orange/30 bg-orange/10 px-6 py-5 text-sm text-orange">
        Base de données injoignable. Exécutez{" "}
        <code className="font-mono">scripts/blog-schema.sql</code> dans la
        console Supabase, puis rechargez cette page.
      </div>
    );
  }

  const brouillons = articles.filter((a) => !a.published).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Articles du blog</h1>
          <p className="mt-1 text-sm text-white/50">
            {articles.length} article{articles.length > 1 ? "s" : ""}
            {brouillons > 0 && ` · ${brouillons} brouillon${brouillons > 1 ? "s" : ""}`}
          </p>
        </div>
        <Link
          href="/admin/blog/nouveau"
          className="rounded-full bg-orange px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange/90"
        >
          Nouvel article
        </Link>
      </div>

      {articles.length === 0 ? (
        <p className="rounded-xl border border-white/10 bg-white/5 px-6 py-10 text-center text-sm text-white/50">
          Aucun article pour le moment. Créez le premier.
        </p>
      ) : (
        <ul className="space-y-3">
          {articles.map((article) => (
            <li
              key={article.id}
              className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-xl border border-white/10 bg-white/5 px-5 py-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={
                      article.published
                        ? "rounded-full bg-green-500/15 px-2.5 py-0.5 text-[0.7rem] font-semibold uppercase tracking-wider text-green-400"
                        : "rounded-full bg-white/10 px-2.5 py-0.5 text-[0.7rem] font-semibold uppercase tracking-wider text-white/50"
                    }
                  >
                    {article.published ? "En ligne" : "Brouillon"}
                  </span>
                  <span className="text-xs text-white/40">{article.category}</span>
                  {article.publishedAt && (
                    <span className="text-xs text-white/40">
                      · {dateLisible(article.publishedAt)}
                    </span>
                  )}
                </div>
                <p className="mt-1.5 truncate font-medium text-white">
                  {article.title}
                </p>
                <p className="mt-0.5 truncate text-xs text-white/40">
                  /blog/{article.slug}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {article.published && (
                  <Link
                    href={`/blog/${article.slug}`}
                    target="_blank"
                    className="rounded-full border border-white/20 px-4 py-1.5 text-xs font-medium text-white/70 transition hover:border-orange hover:text-orange"
                  >
                    Voir
                  </Link>
                )}
                <Link
                  href={`/admin/blog/${article.id}`}
                  className="rounded-full border border-white/20 px-4 py-1.5 text-xs font-medium text-white/70 transition hover:border-orange hover:text-orange"
                >
                  Modifier
                </Link>
                <DeleteArticleButton
                  id={article.id}
                  slug={article.slug}
                  titre={article.title}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
