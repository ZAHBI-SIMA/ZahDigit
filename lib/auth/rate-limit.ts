/**
 * Limitation des tentatives de connexion, en mémoire du processus.
 *
 * scrypt rend déjà chaque essai coûteux (~100 ms), mais cela n'autorise
 * qu'une dizaine d'essais par seconde — assez pour venir à bout d'un mot de
 * passe court. Ce compteur ajoute un verrou temporaire après quelques
 * échecs.
 *
 * Limite assumée : l'état vit dans la mémoire du processus. Il est remis à
 * zéro au redémarrage, et chaque instance a le sien si le site est un jour
 * répliqué. Pour un back-office à un seul utilisateur sur un hébergement
 * mono-processus, c'est suffisant ; une table en base serait nécessaire
 * au-delà.
 */

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_ATTEMPTS = 5;
const BLOCK_MS = 15 * 60 * 1000;

type Entry = { count: number; firstAt: number; blockedUntil: number };

const attempts = new Map<string, Entry>();

/** Supprime les entrées périmées pour que la Map ne grossisse pas sans fin. */
function prune(now: number): void {
  for (const [key, entry] of attempts) {
    if (entry.blockedUntil <= now && now - entry.firstAt > WINDOW_MS) {
      attempts.delete(key);
    }
  }
}

/** Secondes restantes avant de pouvoir réessayer, ou 0 si l'accès est libre. */
export function blockedForSeconds(key: string): number {
  const now = Date.now();
  prune(now);

  const entry = attempts.get(key);
  if (!entry || entry.blockedUntil <= now) return 0;

  return Math.ceil((entry.blockedUntil - now) / 1000);
}

/** À appeler après un échec. Renvoie le nombre d'essais restants. */
export function registerFailure(key: string): number {
  const now = Date.now();
  const entry = attempts.get(key);

  if (!entry || now - entry.firstAt > WINDOW_MS) {
    attempts.set(key, { count: 1, firstAt: now, blockedUntil: 0 });
    return MAX_ATTEMPTS - 1;
  }

  entry.count += 1;
  if (entry.count >= MAX_ATTEMPTS) {
    entry.blockedUntil = now + BLOCK_MS;
    entry.count = 0;
    entry.firstAt = now;
    return 0;
  }

  return MAX_ATTEMPTS - entry.count;
}

/** À appeler après une connexion réussie. */
export function clearFailures(key: string): void {
  attempts.delete(key);
}
