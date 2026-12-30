"use client";

import { useEffect, useRef, useState } from "react";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";

type Etat = "repos" | "envoi" | "envoye" | "erreur";

/**
 * Formulaire de commentaire.
 *
 * Volontairement sans react-hook-form, contrairement au formulaire de
 * contact : trois champs et aucune logique conditionnelle ne justifient
 * pas d'embarquer une bibliothèque de plus dans le paquet d'une page
 * d'article. La validation sérieuse est de toute façon côté serveur —
 * celle d'ici n'est qu'un confort.
 *
 * `renderedAt` note l'instant d'affichage : le serveur refuse une
 * soumission arrivée en moins de trois secondes, qu'aucun humain ne
 * produit. Le champ « website » est un leurre, masqué aux lecteurs
 * d'écran comme à l'œil.
 */
export function CommentForm({ postId }: { postId: number }) {
  const [etat, setEtat] = useState<Etat>("repos");
  const [message, setMessage] = useState<string | null>(null);
  const affichageRef = useRef<number>(0);

  useEffect(() => {
    affichageRef.current = Date.now();
  }, []);

  async function envoyer(evenement: React.FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    const formulaire = evenement.currentTarget;
    const donnees = new FormData(formulaire);

    setEtat("envoi");
    setMessage(null);

    try {
      const reponse = await fetch("/api/commentaires", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          postId,
          authorName: String(donnees.get("authorName") ?? ""),
          authorEmail: String(donnees.get("authorEmail") ?? ""),
          body: String(donnees.get("body") ?? ""),
          website: String(donnees.get("website") ?? ""),
          renderedAt: affichageRef.current,
        }),
      });

      const resultat = await reponse.json().catch(() => ({}));

      if (!reponse.ok) {
        setEtat("erreur");
        setMessage(
          resultat?.issues?.fieldErrors
            ? Object.values(resultat.issues.fieldErrors).flat().join(" ")
            : (resultat?.error ?? "Envoi impossible. Réessayez."),
        );
        return;
      }

      formulaire.reset();
      setEtat("envoye");
    } catch {
      setEtat("erreur");
      setMessage("Envoi impossible. Vérifiez votre connexion.");
    }
  }

  if (etat === "envoye") {
    return (
      <div
        role="status"
        className="rounded-2xl border border-orange/30 bg-orange/5 px-6 py-8 text-center"
      >
        <p className="text-base font-semibold text-navy">
          Merci, votre commentaire est bien arrivé.
        </p>
        <p className="mt-2 text-sm leading-relaxed text-gray">
          Il s&apos;affichera dès que nous l&apos;aurons relu. Nous modérons
          chaque message avant publication.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={envoyer} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Votre nom" htmlFor="authorName">
          <Input
            id="authorName"
            name="authorName"
            required
            maxLength={80}
            autoComplete="name"
            placeholder="Awa Koné"
          />
        </Field>

        <Field label="Votre email" htmlFor="authorEmail">
          <Input
            id="authorEmail"
            name="authorEmail"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            placeholder="awa@exemple.ci"
          />
        </Field>
      </div>

      <p className="-mt-1 text-xs text-gray">
        Votre adresse ne sera jamais publiée ni transmise. Elle nous sert
        uniquement à vous répondre.
      </p>

      <Field label="Votre commentaire" htmlFor="body">
        <Textarea
          id="body"
          name="body"
          required
          minLength={10}
          maxLength={4000}
          placeholder="Partagez votre expérience ou posez votre question…"
        />
      </Field>

      {/* Leurre : aria-hidden et tabIndex -1 le retirent du parcours
          clavier et des lecteurs d'écran, donc aucun humain ne le voit.
          Un robot qui remplit tous les champs se signale. */}
      <div aria-hidden="true" className="hidden">
        <label htmlFor="website">Site web</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {etat === "erreur" && message && (
        <p role="alert" className="text-sm font-medium text-red-600">
          {message}
        </p>
      )}

      <Button type="submit" disabled={etat === "envoi"}>
        {etat === "envoi" ? "Envoi…" : "Publier mon commentaire"}
      </Button>
    </form>
  );
}
