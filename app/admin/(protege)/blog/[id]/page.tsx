import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/admin";
import { articleParId } from "@/lib/db/blog";
import { ArticleForm } from "../ArticleForm";
import { modifierArticleAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function ModifierArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();

  const { id } = await params;
  const numero = Number.parseInt(id, 10);
  if (!Number.isFinite(numero)) notFound();

  const article = await articleParId(numero);
  if (!article) notFound();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Modifier l&apos;article</h1>
        <p className="mt-1 text-sm text-white/50">{article.title}</p>
      </div>
      <ArticleForm article={article} action={modifierArticleAction} />
    </div>
  );
}
