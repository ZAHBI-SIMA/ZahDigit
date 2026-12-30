"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { slugifier, type BlogPost } from "@/lib/db/blog-types";
import { markdownVersHtml, tempsDeLecture } from "@/lib/blog/markdown";
import type { EtatFormulaire } from "./actions";

const champ =
  "w-full rounded-lg border border-white/15 bg-navy px-3 py-2 text-sm text-white " +
  "placeholder:text-white/30 focus:border-orange focus:outline-none";
const etiquette =
  "block text-xs font-semibold uppercase tracking-wider text-white/50";
const aide = "mt-1 text-xs text-white/35";

function Champ({
  nom,
  libelle,
  valeur,
  aideTexte,
  type = "text",
  requis = false,
  placeholder,
  onChange,
}: {
  nom: string;
  libelle: string;
  valeur?: string | number | null;
  aideTexte?: string;
  type?: string;
  requis?: boolean;
  placeholder?: string;
  onChange?: (v: string) => void;
}) {
  return (
    <div>
      <label className={etiquette} htmlFor={nom}>
        {libelle} {requis && <span className="text-orange">*</span>}
      </label>
      <input
        id={nom}
        name={nom}
        type={type}
        required={requis}
        placeholder={placeholder}
        defaultValue={valeur ?? ""}
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
        className={`mt-1.5 ${champ}`}
      />
      {aideTexte && <p className={aide}>{aideTexte}</p>}
    </div>
  );
}

/** Catégories proposées. Le champ reste libre : la liste guide, elle n'enferme pas. */
const CATEGORIES = [
  "Production vidéo",
  "Contenu UGC",
  "Réseaux sociaux",
  "Stratégie",
  "Coulisses",
];

export function ArticleForm({
  article,
  action,
}: {
  article?: BlogPost;
  action: (etat: EtatFormulaire, form: FormData) => Promise<EtatFormulaire>;
}) {
  const [etat, soumettre, enCours] = useActionState(action, {});

  const [titre, setTitre] = useState(article?.title ?? "");
  const [slug, setSlug] = useState(article?.slug ?? "");
  const [contenu, setContenu] = useState(article?.content ?? "");
  const [extrait, setExtrait] = useState(article?.excerpt ?? "");
  const [apercu, setApercu] = useState(false);

  // Le slug suit le titre tant que l'auteur n'y a pas touché, et pour un
  // article déjà publié on n'y touche plus : changer l'adresse d'un
  // article en ligne casse tous les liens qui pointent dessus.
  const slugAuto = !article && !slug;
  const slugEffectif = slugAuto ? slugifier(titre) : slug;

  return (
    <form action={soumettre} className="space-y-6">
      {article && <input type="hidden" name="id" value={article.id} />}

      {etat.error && (
        <p
          role="alert"
          className="rounded-lg border border-orange/30 bg-orange/10 px-4 py-3 text-sm text-orange"
        >
          {etat.error}
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <Champ
          nom="title"
          libelle="Titre"
          requis
          valeur={titre}
          onChange={setTitre}
          placeholder="Pourquoi l'UGC convertit mieux qu'un spot classique"
        />
        <div>
          <label className={etiquette} htmlFor="slug">
            Adresse de l&apos;article
          </label>
          <input
            id="slug"
            name="slug"
            value={slugEffectif}
            onChange={(e) => setSlug(e.target.value)}
            className={`mt-1.5 ${champ}`}
            placeholder="pourquoi-ugc-convertit-mieux"
          />
          <p className={aide}>
            /blog/{slugEffectif || "…"}
            {article && " — la modifier casse les liens déjà partagés."}
          </p>
        </div>
      </div>

      <div>
        <label className={etiquette} htmlFor="excerpt">
          Extrait <span className="text-orange">*</span>
        </label>
        <textarea
          id="excerpt"
          name="excerpt"
          required
          rows={3}
          maxLength={300}
          value={extrait}
          onChange={(e) => setExtrait(e.target.value)}
          className={`mt-1.5 ${champ}`}
          placeholder="Résumé en deux phrases, affiché dans les listes et lors des partages."
        />
        <p className={aide}>
          {extrait.length} / 300 caractères — visible dans la liste, sur
          l&apos;accueil, et dans les résultats de recherche.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label className={etiquette} htmlFor="category">
            Catégorie
          </label>
          <input
            id="category"
            name="category"
            list="categories-blog"
            defaultValue={article?.category ?? "Production vidéo"}
            className={`mt-1.5 ${champ}`}
          />
          <datalist id="categories-blog">
            {CATEGORIES.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>
        <Champ nom="author" libelle="Auteur" valeur={article?.author ?? "ZahDigit"} />
        <Champ
          nom="publishedAt"
          libelle="Date de publication"
          type="date"
          valeur={article?.publishedAt?.slice(0, 10) ?? ""}
          aideTexte="Vide = aujourd'hui à la publication."
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Champ
          nom="coverImage"
          libelle="Image de couverture"
          valeur={article?.coverImage}
          placeholder="https://…supabase.co/storage/v1/object/public/blog/photo.jpg"
          aideTexte="Adresse publique de l'image. Format conseillé : 1200 × 675."
        />
        <Champ
          nom="coverAlt"
          libelle="Description de l'image"
          valeur={article?.coverAlt}
          placeholder="Tournage d'un spot produit dans un studio d'Abidjan"
          aideTexte="Obligatoire si une image est renseignée."
        />
      </div>

      <div>
        <div className="flex items-center justify-between gap-4">
          <label className={etiquette} htmlFor="content">
            Contenu <span className="text-orange">*</span>
          </label>
          <button
            type="button"
            onClick={() => setApercu((v) => !v)}
            className="rounded-full border border-white/20 px-3 py-1 text-xs font-medium text-white/70 transition hover:border-orange hover:text-orange"
          >
            {apercu ? "Revenir à l'édition" : "Aperçu"}
          </button>
        </div>

        {apercu ? (
          /* Le même convertisseur que le site public : ce que l'aperçu
             montre est exactement ce que le visiteur verra. Un aperçu
             approximatif vaudrait moins que pas d'aperçu. */
          <div
            className="mt-1.5 min-h-[18rem] rounded-lg border border-white/15 bg-white px-5 py-4"
            dangerouslySetInnerHTML={{ __html: markdownVersHtml(contenu) }}
          />
        ) : (
          <textarea
            id="content"
            name="content"
            required
            rows={20}
            value={contenu}
            onChange={(e) => setContenu(e.target.value)}
            className={`mt-1.5 ${champ} font-mono text-[0.8rem] leading-relaxed`}
            placeholder={"## Un sous-titre\n\nUn paragraphe avec du **gras**, de l'*italique* et un [lien](https://exemple.ci).\n\n- un point\n- un autre\n\n> Une citation.\n\n![Description de l'image](https://…/photo.jpg)"}
          />
        )}

        {/* Le champ reste dans le formulaire en mode aperçu : un
            textarea démonté n'enverrait rien à la soumission. */}
        {apercu && <input type="hidden" name="content" value={contenu} />}

        <p className={aide}>
          Markdown : <code>##</code> titre, <code>###</code> sous-titre,{" "}
          <code>**gras**</code>, <code>*italique*</code>, <code>- liste</code>,{" "}
          <code>1. numérotée</code>, <code>&gt; citation</code>,{" "}
          <code>[texte](lien)</code>, <code>![description](image)</code>,{" "}
          <code>---</code> séparateur. — {tempsDeLecture(contenu)} min de
          lecture.
        </p>
      </div>

      <label className="flex items-start gap-3 rounded-lg border border-white/10 bg-white/5 px-4 py-3">
        <input
          type="checkbox"
          name="published"
          defaultChecked={article?.published ?? false}
          className="mt-0.5 h-4 w-4 accent-orange"
        />
        <span className="text-sm text-white/80">
          Publier l&apos;article
          <span className="mt-0.5 block text-xs text-white/40">
            Décoché, il reste un brouillon invisible du public.
          </span>
        </span>
      </label>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={enCours}
          className="rounded-full bg-orange px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-orange/90 disabled:opacity-60"
        >
          {enCours ? "Enregistrement…" : article ? "Enregistrer" : "Créer l'article"}
        </button>
        <Link
          href="/admin/blog"
          className="rounded-full border border-white/20 px-6 py-2.5 text-sm font-medium text-white/70 transition hover:border-white/40 hover:text-white"
        >
          Annuler
        </Link>
      </div>
    </form>
  );
}
