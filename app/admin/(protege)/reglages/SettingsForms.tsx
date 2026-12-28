"use client";

import { useActionState } from "react";

import {
  changePassword,
  saveSettings,
  type SettingsResult,
} from "./actions";

type Field = {
  name: string;
  label: string;
  defaultValue: string;
  hint?: string;
  inputMode?: "numeric" | "tel" | "email";
};

function Feedback({ state }: { state: SettingsResult }) {
  if (!state.error && !state.ok) return null;
  return (
    <p
      role="status"
      className={`mt-4 rounded-lg border px-4 py-3 text-sm ${
        state.error
          ? "border-red-500/30 bg-red-500/10 text-red-200"
          : "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
      }`}
    >
      {state.error ?? state.ok}
    </p>
  );
}

export function SettingsForm({
  contactFields,
  priceFields,
}: {
  contactFields: Field[];
  priceFields: Field[];
}) {
  const [state, action, pending] = useActionState<SettingsResult, FormData>(
    saveSettings,
    {},
  );

  return (
    <form action={action}>
      <section>
        <h2 className="text-lg font-semibold text-white">Coordonnées</h2>
        <p className="mt-1 text-sm text-white/50">
          Affichées dans l&apos;en-tête, le pied de page et la page contact.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {contactFields.map((field) => (
            <TextField key={field.name} field={field} />
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold text-white">Tarifs des formules</h2>
        <p className="mt-1 text-sm text-white/50">
          Montants en FCFA, chiffres uniquement. Le formatage avec séparateurs
          est appliqué automatiquement à l&apos;affichage.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {priceFields.map((field) => (
            <TextField key={field.name} field={field} />
          ))}
        </div>
      </section>

      <Feedback state={state} />

      <button
        type="submit"
        disabled={pending}
        className="mt-6 rounded-full bg-orange px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-orange/90 disabled:opacity-60"
      >
        {pending ? "Enregistrement…" : "Enregistrer les réglages"}
      </button>
    </form>
  );
}

function TextField({ field }: { field: Field }) {
  return (
    <div>
      <label
        htmlFor={field.name}
        className="block text-xs uppercase tracking-wider text-white/40"
      >
        {field.label}
      </label>
      <input
        id={field.name}
        name={field.name}
        defaultValue={field.defaultValue}
        inputMode={field.inputMode}
        maxLength={200}
        className="mt-1.5 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-orange"
      />
      {field.hint ? (
        <p className="mt-1 text-xs text-white/30">{field.hint}</p>
      ) : null}
    </div>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState<SettingsResult, FormData>(
    changePassword,
    {},
  );

  return (
    <form action={action} className="mt-10 border-t border-white/10 pt-10">
      <h2 className="text-lg font-semibold text-white">Mot de passe</h2>
      <p className="mt-1 text-sm text-white/50">
        12 caractères minimum. Le mot de passe n&apos;est jamais stocké en
        clair, seule son empreinte scrypt l&apos;est.
      </p>

      <div className="mt-4 grid max-w-xl gap-4 sm:grid-cols-3">
        <div>
          <label
            htmlFor="current"
            className="block text-xs uppercase tracking-wider text-white/40"
          >
            Actuel
          </label>
          <input
            id="current"
            name="current"
            type="password"
            required
            autoComplete="current-password"
            className="mt-1.5 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-orange"
          />
        </div>
        <div>
          <label
            htmlFor="next"
            className="block text-xs uppercase tracking-wider text-white/40"
          >
            Nouveau
          </label>
          <input
            id="next"
            name="next"
            type="password"
            required
            minLength={12}
            autoComplete="new-password"
            className="mt-1.5 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-orange"
          />
        </div>
        <div>
          <label
            htmlFor="confirm"
            className="block text-xs uppercase tracking-wider text-white/40"
          >
            Confirmer
          </label>
          <input
            id="confirm"
            name="confirm"
            type="password"
            required
            minLength={12}
            autoComplete="new-password"
            className="mt-1.5 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-orange"
          />
        </div>
      </div>

      <Feedback state={state} />

      <button
        type="submit"
        disabled={pending}
        className="mt-6 rounded-full border border-white/20 px-6 py-2.5 text-sm font-medium text-white/80 transition hover:border-orange hover:text-orange disabled:opacity-60"
      >
        {pending ? "Modification…" : "Changer le mot de passe"}
      </button>
    </form>
  );
}
