"use client";

import { useActionState } from "react";
import { deleteProjectAction, type FormState } from "./actions";

export function DeleteButton({ id, slug, nom }: { id: number; slug: string; nom: string }) {
  const [etat, supprimer, enCours] = useActionState(deleteProjectAction, {} as FormState);

  return (
    <form
      action={supprimer}
      onSubmit={(e) => {
        // La suppression est définitive : aucune corbeille côté base.
        if (!confirm(`Supprimer définitivement « ${nom} » ? Cette action est irréversible.`)) {
          e.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="slug" value={slug} />
      <button
        type="submit"
        disabled={enCours}
        className="text-xs text-white/40 transition-colors hover:text-red-300 disabled:opacity-50"
      >
        {enCours ? "Suppression…" : "Supprimer"}
      </button>
      {etat.error && <p className="mt-1 text-xs text-red-300">{etat.error}</p>}
    </form>
  );
}
