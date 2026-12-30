"use client";

import { useActionState } from "react";
import {
  basculerApprobationAction,
  supprimerCommentaireAction,
} from "./actions";

export function BoutonApprobation({
  id,
  slug,
  approuve,
}: {
  id: number;
  slug: string;
  approuve: boolean;
}) {
  const [etat, soumettre, enCours] = useActionState(
    basculerApprobationAction,
    {},
  );

  return (
    <form action={soumettre}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="approuver" value={approuve ? "non" : "oui"} />
      <button
        type="submit"
        disabled={enCours}
        title={etat.error}
        className={
          approuve
            ? "rounded-full border border-white/20 px-4 py-1.5 text-xs font-medium text-white/60 transition hover:border-white/40 hover:text-white disabled:opacity-50"
            : "rounded-full bg-orange px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-orange/90 disabled:opacity-50"
        }
      >
        {enCours ? "…" : approuve ? "Retirer du site" : "Approuver"}
      </button>
    </form>
  );
}

export function BoutonSuppression({ id, slug }: { id: number; slug: string }) {
  const [etat, soumettre, enCours] = useActionState(
    supprimerCommentaireAction,
    {},
  );

  return (
    <form
      action={soumettre}
      onSubmit={(e) => {
        if (!confirm("Supprimer définitivement ce commentaire ?")) {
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
