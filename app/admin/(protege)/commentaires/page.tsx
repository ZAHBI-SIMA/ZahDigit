import Link from "next/link";
import { requireAdmin } from "@/lib/auth/admin";
import { dateLisible, listerCommentairesAdmin } from "@/lib/db/blog";
import { BoutonApprobation, BoutonSuppression } from "./CommentActions";

export const dynamic = "force-dynamic";

export default async function ModerationPage() {
  await requireAdmin();
  const commentaires = await listerCommentairesAdmin();

  if (commentaires === null) {
    return (
      <div className="rounded-xl border border-orange/30 bg-orange/10 px-6 py-5 text-sm text-orange">
        Base de données injoignable. Exécutez{" "}
        <code className="font-mono">scripts/blog-schema.sql</code> dans la
        console Supabase, puis rechargez cette page.
      </div>
    );
  }

  const enAttente = commentaires.filter((c) => !c.approved);
  const enLigne = commentaires.filter((c) => c.approved);

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-white">Commentaires</h1>
        <p className="mt-1 text-sm text-white/50">
          {enAttente.length} en attente · {enLigne.length} en ligne
        </p>
      </div>

      <Groupe
        titre="En attente de validation"
        vide="Rien à relire pour le moment."
        commentaires={enAttente}
      />

      <Groupe
        titre="Publiés"
        vide="Aucun commentaire publié."
        commentaires={enLigne}
      />
    </div>
  );
}

type Commentaire = NonNullable<
  Awaited<ReturnType<typeof listerCommentairesAdmin>>
>[number];

function Groupe({
  titre,
  vide,
  commentaires,
}: {
  titre: string;
  vide: string;
  commentaires: Commentaire[];
}) {
  return (
    <section>
      <h2 className="text-xs font-semibold uppercase tracking-wider text-white/40">
        {titre}
      </h2>

      {commentaires.length === 0 ? (
        <p className="mt-4 rounded-xl border border-white/10 bg-white/5 px-6 py-8 text-center text-sm text-white/40">
          {vide}
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {commentaires.map((c) => (
            <li
              key={c.id}
              className="rounded-xl border border-white/10 bg-white/5 px-5 py-4"
            >
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-medium text-white">{c.authorName}</span>
                {/* L'adresse n'est visible que d'ici : la lecture
                    publique ne la sélectionne même pas. */}
                <a
                  href={`mailto:${c.authorEmail}`}
                  className="text-xs text-white/40 underline-offset-2 hover:text-orange hover:underline"
                >
                  {c.authorEmail}
                </a>
                <span className="text-xs text-white/30">
                  · {dateLisible(c.createdAt)}
                </span>
              </div>

              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-white/80">
                {c.body}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                {c.postSlug ? (
                  <Link
                    href={`/blog/${c.postSlug}`}
                    target="_blank"
                    className="text-xs text-white/40 underline-offset-2 hover:text-orange hover:underline"
                  >
                    {c.postTitle}
                  </Link>
                ) : (
                  <span className="text-xs text-white/30">{c.postTitle}</span>
                )}
                <div className="ml-auto flex items-center gap-2">
                  <BoutonApprobation
                    id={c.id}
                    slug={c.postSlug}
                    approuve={c.approved}
                  />
                  <BoutonSuppression id={c.id} slug={c.postSlug} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
