"use client";

import { useActionState } from "react";
import { supprimerArticleAction } from "./actions";

/**
 * Suppression d'un article.
 *
 * La confirmation native suffit ici : l'action est rare, et elle
 * emporte les commentaires de l'article — ce que le message dit
 * explicitement, parce qu'une suppression dont on ne mesure pas la
 * portée est une mauvaise surprise garantie.
 */
export function DeleteArticleButton({
  id,
  slug,
  titre,
}: {
  id: number;
  slug: string;
  titre: string;
}) {
  const [etat, soumettre, enCours] = useActionState(supprimerArticleAction, {});

  return (
    <form
      action={soumettre}
      onSubmit={(e) => {
        if (
          !confirm(
            `Supprimer « ${titre} » ?\n\nL'article et tous ses commentaires seront effacés. Cette action est irréversible.`,
          )
        ) {
          e.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="slug" value={slug} />
      <button
        type="submit"
        disabled={enCours}
        title={etat.error}
        className="rounded-full border border-white/20 px-4 py-1.5 text-xs font-medium text-white/50 transition hover:border-red-400 hover:text-red-400 disabled:opacity-50"
      >
        {enCours ? "…" : "Supprimer"}
      </button>
    </form>
  );
}
