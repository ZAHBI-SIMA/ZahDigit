"use client";

import { useActionState } from "react";

import { login, type LoginState } from "./actions";

const initialState: LoginState = {};

export function LoginForm({ suivant }: { suivant: string }) {
  // useActionState remplace useFormState depuis React 19 : il garde l'état
  // renvoyé par l'action serveur et expose l'état « en cours d'envoi ».
  const [state, formAction, pending] = useActionState(login, initialState);

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="suivant" value={suivant} />

      <div>
        <label
          htmlFor="email"
          className="block text-sm font-medium text-white/80"
        >
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="username"
          autoFocus
          className="mt-2 w-full rounded-lg border border-white/15 bg-white/5 px-4 py-2.5 text-white placeholder-white/30 outline-none transition focus:border-orange focus:ring-1 focus:ring-orange"
          placeholder="admin@zahdigit.com"
        />
      </div>

      <div>
        <label
          htmlFor="password"
          className="block text-sm font-medium text-white/80"
        >
          Mot de passe
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="mt-2 w-full rounded-lg border border-white/15 bg-white/5 px-4 py-2.5 text-white placeholder-white/30 outline-none transition focus:border-orange focus:ring-1 focus:ring-orange"
          placeholder="••••••••"
        />
      </div>

      {state.error ? (
        // role="alert" fait annoncer le message par les lecteurs d'écran
        // dès son apparition, sans que l'utilisateur ait à le chercher.
        <p
          role="alert"
          className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200"
        >
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-orange px-6 py-3 font-semibold text-white transition hover:bg-orange/90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
