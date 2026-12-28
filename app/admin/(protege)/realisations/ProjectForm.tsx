"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  ASPECT_LABELS,
  PROJECT_ASPECTS,
  slugify,
  type AdminProject,
} from "@/lib/db/project-types";
import type { FormState } from "./actions";

const champ =
  "w-full rounded-lg border border-white/15 bg-navy px-3 py-2 text-sm text-white " +
  "placeholder:text-white/30 focus:border-orange focus:outline-none";
const etiquette = "block text-xs font-semibold uppercase tracking-wider text-white/50";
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

function Zone({
  nom,
  libelle,
  valeur,
  aideTexte,
  requis = false,
  lignes = 3,
}: {
  nom: string;
  libelle: string;
  valeur?: string | null;
  aideTexte?: string;
  requis?: boolean;
  lignes?: number;
}) {
  return (
    <div>
      <label className={etiquette} htmlFor={nom}>
        {libelle} {requis && <span className="text-orange">*</span>}
      </label>
      <textarea
        id={nom}
        name={nom}
        rows={lignes}
        required={requis}
        defaultValue={valeur ?? ""}
        className={`mt-1.5 ${champ} resize-y`}
      />
      {aideTexte && <p className={aide}>{aideTexte}</p>}
    </div>
  );
}

function Section({
  titre,
  children,
}: {
  titre: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
      <h2 className="text-sm font-semibold text-white">{titre}</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

export function ProjectForm({
  action,
  projet,
}: {
  action: (etat: FormState, form: FormData) => Promise<FormState>;
  projet?: AdminProject;
}) {
  const [etat, soumettre, enCours] = useActionState(action, {});

  // L'identifiant suit le nom tant que l'utilisateur ne l'a pas modifié
  // lui-même. Sur une réalisation existante, on n'y touche jamais : le
  // changer casserait l'URL publique et les liens déjà partagés.
  const [slug, setSlug] = useState(projet?.slug ?? "");
  const [slugManuel, setSlugManuel] = useState(Boolean(projet));

  return (
    <form action={soumettre} className="space-y-5">
      {projet && <input type="hidden" name="id" value={projet.id} />}

      {etat.error && (
        <p
          role="alert"
          className="rounded-lg border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200"
        >
          {etat.error}
        </p>
      )}

      <Section titre="Identité">
        <Champ
          nom="name"
          libelle="Nom du projet"
          requis
          valeur={projet?.name}
          placeholder="Spot Briel de Luxe"
          onChange={(v) => {
            if (!slugManuel) setSlug(slugify(v));
          }}
        />
        <div>
          <label className={etiquette} htmlFor="slug">
            Identifiant d&apos;URL
          </label>
          <input
            id="slug"
            name="slug"
            value={slug}
            onChange={(e) => {
              setSlugManuel(true);
              setSlug(e.target.value);
            }}
            className={`mt-1.5 ${champ}`}
          />
          <p className={aide}>
            /realisations/{slug || "…"}
            {projet && " — le modifier casse les liens déjà partagés."}
          </p>
        </div>

        <Champ
          nom="category"
          libelle="Catégorie"
          requis
          valeur={projet?.category}
          placeholder="UGC / Cosmétique"
        />
        <div>
          <label className={etiquette} htmlFor="aspect">
            Format
          </label>
          <select
            id="aspect"
            name="aspect"
            defaultValue={projet?.aspect ?? "16:9"}
            className={`mt-1.5 ${champ}`}
          >
            {PROJECT_ASPECTS.map((a) => (
              <option key={a} value={a} className="bg-navy">
                {ASPECT_LABELS[a]}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <Zone
            nom="description"
            libelle="Description"
            requis
            valeur={projet?.description}
            aideTexte="Une à deux phrases, affichées sur la vignette et en tête de fiche."
          />
        </div>
      </Section>

      <Section titre="Média">
        <div className="sm:col-span-2">
          <Champ
            nom="videoUrl"
            libelle="URL de la vidéo"
            valeur={projet?.videoUrl}
            placeholder="https://…supabase.co/storage/v1/object/public/portfolio/spot.mp4"
            aideTexte="Fichier Supabase Storage, YouTube ou Vimeo : le lecteur s'adapte."
          />
        </div>
        <Champ
          nom="coverImage"
          libelle="Image de couverture"
          valeur={projet?.coverImage}
          placeholder="/ma-couverture.jpg"
          aideTexte="Sert aussi d'affiche avant lecture de la vidéo."
        />
        <Champ
          nom="liveUrl"
          libelle="Lien externe"
          valeur={projet?.liveUrl}
          placeholder="https://…"
          aideTexte="Pour un projet digital : adresse du site livré."
        />
      </Section>

      <Section titre="Contexte">
        <Champ nom="client" libelle="Client" valeur={projet?.client} />
        <Champ nom="sector" libelle="Secteur" valeur={projet?.sector} placeholder="Cosmétique" />
        <Champ nom="year" libelle="Année" type="number" valeur={projet?.year} placeholder="2026" />
        <Champ nom="duration" libelle="Durée" valeur={projet?.duration} placeholder="30 s" />
        <Champ
          nom="projectType"
          libelle="Nature"
          valeur={projet?.projectType}
          placeholder="Spot publicitaire"
        />
        <Champ
          nom="platform"
          libelle="Plateforme"
          valeur={projet?.platform}
          placeholder="TikTok"
          aideTexte="Affichée en pastille sur la vignette."
        />
      </Section>

      <Section titre="Étude de cas (facultatif)">
        <div className="sm:col-span-2">
          <Zone nom="problem" libelle="Problématique" valeur={projet?.problem} />
        </div>
        <div className="sm:col-span-2">
          <Zone nom="solution" libelle="Solution apportée" valeur={projet?.solution} />
        </div>
      </Section>

      <Section titre="Publication">
        <Champ
          nom="sortOrder"
          libelle="Ordre d'affichage"
          type="number"
          valeur={projet?.sortOrder ?? 0}
          aideTexte="Le plus petit nombre apparaît en premier."
        />
        <div className="space-y-3 pt-5">
          <label className="flex items-center gap-2.5 text-sm text-white/80">
            <input
              type="checkbox"
              name="published"
              defaultChecked={projet?.published ?? false}
              className="h-4 w-4 accent-orange"
            />
            Visible du public
          </label>
          <label className="flex items-center gap-2.5 text-sm text-white/80">
            <input
              type="checkbox"
              name="secondary"
              defaultChecked={projet?.secondary ?? false}
              className="h-4 w-4 accent-orange"
            />
            Projet digital — affiché à part, sans mise en avant
          </label>
        </div>
      </Section>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={enCours}
          className="rounded-lg bg-orange px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange/90 disabled:opacity-50"
        >
          {enCours ? "Enregistrement…" : projet ? "Enregistrer" : "Créer la réalisation"}
        </button>
        <Link
          href="/admin/realisations"
          className="text-sm text-white/50 transition-colors hover:text-white"
        >
          Annuler
        </Link>
      </div>
    </form>
  );
}
