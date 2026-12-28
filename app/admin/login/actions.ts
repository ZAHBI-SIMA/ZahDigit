"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { verifyCredentials } from "@/lib/auth/admin";
import {
  blockedForSeconds,
  clearFailures,
  registerFailure,
} from "@/lib/auth/rate-limit";
import { createSession, destroySession } from "@/lib/auth/session";

export type LoginState = { error?: string };

/** Identifie le client derrière le proxy de l'hébergeur. */
async function clientKey(): Promise<string> {
  const incoming = await headers();
  const forwarded = incoming.get("x-forwarded-for");
  return (
    forwarded?.split(",")[0]?.trim() || incoming.get("x-real-ip") || "inconnu"
  );
}

export async function login(
  _previous: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const requested = String(formData.get("suivant") ?? "");

  if (!email || !password) {
    return { error: "Renseignez votre email et votre mot de passe." };
  }

  const key = await clientKey();

  const waitSeconds = blockedForSeconds(key);
  if (waitSeconds > 0) {
    const minutes = Math.ceil(waitSeconds / 60);
    return {
      error: `Trop de tentatives. Réessayez dans ${minutes} minute${minutes > 1 ? "s" : ""}.`,
    };
  }

  if (!(await verifyCredentials(email, password))) {
    const remaining = registerFailure(key);
    // Un message unique pour l'email et pour le mot de passe : préciser
    // lequel est faux confirmerait à un attaquant qu'un email existe.
    return {
      error:
        remaining > 0
          ? `Identifiants incorrects. ${remaining} tentative${remaining > 1 ? "s" : ""} avant blocage.`
          : "Trop de tentatives. Accès bloqué 15 minutes.",
    };
  }

  clearFailures(key);
  await createSession(email.trim().toLowerCase());

  // La destination vient de l'URL : on n'accepte qu'un chemin interne au
  // back-office, sans quoi un lien piégé pourrait rediriger ailleurs
  // juste après la connexion.
  const safeNext =
    requested.startsWith("/admin") && !requested.startsWith("//")
      ? requested
      : "/admin";

  redirect(safeNext);
}

export async function logout(): Promise<void> {
  await destroySession();
  redirect("/admin/login");
}
