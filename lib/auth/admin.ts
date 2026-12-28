import { redirect } from "next/navigation";

import { getStoredPasswordHash } from "@/lib/db/settings";

import { verifyPassword } from "./password";
import { readSession, type AdminSession } from "./session";

/**
 * Identifiants de l'administrateur et garde d'accès.
 *
 * Le mot de passe n'existe nulle part en clair : seul son haché scrypt est
 * stocké, dans .env.local (ignoré par git). Le fichier .env.example ne
 * contient que des valeurs d'exemple.
 */

export function getAdminEmail(): string {
  return (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
}

export function isAdminConfigured(): boolean {
  return Boolean(
    getAdminEmail() &&
      process.env.ADMIN_PASSWORD_HASH &&
      process.env.ADMIN_SESSION_SECRET,
  );
}

/**
 * Vérifie un couple email / mot de passe.
 *
 * Le haché est toujours recalculé, même quand l'email ne correspond pas :
 * répondre immédiatement sur un email inconnu rendrait la réponse beaucoup
 * plus rapide, ce qui permettrait de deviner quels emails existent.
 */
export async function verifyCredentials(
  email: string,
  password: string,
): Promise<boolean> {
  const expectedEmail = getAdminEmail();

  // Le mot de passe changé depuis /admin/reglages est en base ; sinon, ou
  // si la base est injoignable, on retombe sur la valeur de .env.local.
  // Cet ordre évite de rester enfermé dehors en cas de panne de base.
  const storedHash =
    (await getStoredPasswordHash()) ?? process.env.ADMIN_PASSWORD_HASH;
  if (!expectedEmail || !storedHash) return false;

  const emailMatches = email.trim().toLowerCase() === expectedEmail;
  const passwordMatches = await verifyPassword(password, storedHash);

  return emailMatches && passwordMatches;
}

/**
 * À appeler en tête de chaque page et de chaque action du back-office.
 *
 * La vérification vit ici, dans le code serveur, et non dans proxy.ts : la
 * documentation de Next 16 précise que le proxy peut être déployé sur un CDN
 * et ne doit pas être la seule barrière. Le proxy ne fait qu'éviter un aller
 * -retour inutile quand le cookie est absent.
 */
export async function requireAdmin(): Promise<AdminSession> {
  const session = await readSession();
  if (!session) redirect("/admin/login");
  return session;
}
