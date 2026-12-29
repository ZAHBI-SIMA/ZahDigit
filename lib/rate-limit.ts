/**
 * Limitation de débit en mémoire, par instance serveur.
 *
 * Deux défauts de la version précédente sont corrigés ici.
 *
 * La table ne se vidait jamais : chaque adresse vue y restait pour
 * toujours, et une avalanche d'adresses différentes faisait grossir la
 * mémoire sans fin. Un balayage retire désormais les entrées dont tous
 * les horodatages ont expiré.
 *
 * La fenêtre et le plafond étaient figés : impossible d'appliquer la
 * même mécanique à un endpoint au rythme différent sans recopier le
 * code. Ils sont maintenant des paramètres.
 *
 * Reste la limite de fond : cette table vit dans un processus. Avec
 * plusieurs instances, chacune compte de son côté, et le plafond réel
 * est multiplié par leur nombre. Pour un site à une instance c'est
 * suffisant ; au-delà, il faudra un magasin partagé.
 */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;

/** Au-delà, on purge avant d'ajouter, même si rien n'a expiré. */
const TAILLE_MAX = 10_000;

const hits = new Map<string, number[]>();

function purger(maintenant: number, fenetre: number): void {
  for (const [cle, horodatages] of hits) {
    if (horodatages.every((t) => maintenant - t >= fenetre)) hits.delete(cle);
  }
}

export function isRateLimited(
  key: string,
  max: number = MAX_REQUESTS,
  windowMs: number = WINDOW_MS,
): boolean {
  const now = Date.now();

  if (hits.size >= TAILLE_MAX) purger(now, windowMs);

  const timestamps = (hits.get(key) ?? []).filter((t) => now - t < windowMs);

  if (timestamps.length >= max) {
    hits.set(key, timestamps);
    return true;
  }

  timestamps.push(now);
  hits.set(key, timestamps);
  return false;
}

/**
 * Adresse de l'appelant, pour servir de clé.
 *
 * `x-forwarded-for` est posé par le proxy de l'hébergeur et falsifiable
 * si rien ne tourne devant : la limite freine les abus ordinaires, elle
 * n'arrête pas un attaquant déterminé. C'est une mesure de confort, pas
 * une barrière.
 */
export function adresseAppelant(request: Request): string {
  const transmise = request.headers.get("x-forwarded-for");
  if (transmise) return transmise.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "inconnue";
}
