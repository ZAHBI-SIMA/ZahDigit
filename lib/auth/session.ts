import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * Session administrateur portée par un cookie signé.
 *
 * Le cookie contient la session elle-même (email + expiration), signée par
 * le serveur — il n'y a donc aucune table de sessions à maintenir. Le client
 * peut lire son contenu mais pas le modifier : toute retouche invalide la
 * signature HMAC, que lui seul ne peut pas recalculer sans le secret.
 */

export const SESSION_COOKIE = "zd_admin_session";

const MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 jours

export type AdminSession = { email: string; exp: number };

/**
 * Le secret n'a volontairement aucune valeur par défaut : un secret de repli
 * codé en dur serait public (il est dans le dépôt), et toute personne le
 * connaissant pourrait forger une session d'administrateur valide.
 */
function secret(): string {
  const value = process.env.ADMIN_SESSION_SECRET;
  if (!value || value.length < 32) {
    throw new Error(
      "ADMIN_SESSION_SECRET est absente ou trop courte (32 caractères minimum). " +
        "Ajoutez-la dans .env.local — voir .env.example.",
    );
  }
  return value;
}

function b64url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function sign(payload: string): string {
  return b64url(createHmac("sha256", secret()).update(payload).digest());
}

function serialize(session: AdminSession): string {
  const payload = b64url(JSON.stringify(session));
  return `${payload}.${sign(payload)}`;
}

/** Renvoie la session si le jeton est authentique et non expiré, sinon null. */
export function parseToken(token: string | undefined): AdminSession | null {
  if (!token) return null;

  const separator = token.lastIndexOf(".");
  if (separator <= 0) return null;

  const payload = token.slice(0, separator);
  const signature = token.slice(separator + 1);

  const expected = Buffer.from(sign(payload));
  const received = Buffer.from(signature);
  // timingSafeEqual exige des longueurs égales et lève une exception sinon.
  if (expected.length !== received.length) return null;
  if (!timingSafeEqual(expected, received)) return null;

  let session: unknown;
  try {
    session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch {
    return null;
  }

  if (
    typeof session !== "object" ||
    session === null ||
    typeof (session as AdminSession).email !== "string" ||
    typeof (session as AdminSession).exp !== "number"
  ) {
    return null;
  }

  const valid = session as AdminSession;
  if (valid.exp * 1000 <= Date.now()) return null;

  return valid;
}

export async function createSession(email: string): Promise<void> {
  const session: AdminSession = {
    email,
    exp: Math.floor(Date.now() / 1000) + MAX_AGE_SECONDS,
  };

  const store = await cookies();
  store.set(SESSION_COOKIE, serialize(session), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function readSession(): Promise<AdminSession | null> {
  const store = await cookies();
  return parseToken(store.get(SESSION_COOKIE)?.value);
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}
