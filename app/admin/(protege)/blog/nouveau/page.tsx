import { requireAdmin } from "@/lib/auth/admin";
import { ArticleForm } from "../ArticleForm";
import { creerArticleAction } from "../actions";

export default async function NouvelArticlePage() {
  await requireAdmin();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Nouvel article</h1>
        <p className="mt-1 text-sm text-white/50">
          Rédigez en Markdown. L&apos;aperçu montre exactement ce que verra le
          visiteur.
        </p>
      </div>
      <ArticleForm action={creerArticleAction} />
    </div>
  );
}
