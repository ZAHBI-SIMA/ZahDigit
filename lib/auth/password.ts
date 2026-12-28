import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

/**
 * Hachage de mot de passe avec scrypt, fourni par la bibliothèque standard
 * de Node — aucun paquet supplémentaire, donc rien de natif à compiler sur
 * Hostinger (l'hébergement a déjà posé des problèmes de ce type).
 *
 * scrypt est volontairement lent et gourmand en mémoire : un attaquant qui
 * récupérerait le hachage ne peut pas tester des millions de mots de passe
 * par seconde comme il le ferait avec un simple SHA-256.
 */

const scrypt = promisify(scryptCallback) as (
  password: string,
  salt: Buffer,
  keylen: number,
) => Promise<Buffer>;

const KEY_LENGTH = 64;
const SALT_LENGTH = 16;

/**
 * Produit une chaîne `scrypt:<sel hex>:<clé hex>`, sûre à stocker en clair.
 *
 * Le séparateur est « : » et surtout pas « $ » : Next.js fait passer les
 * fichiers .env par dotenv-expand, qui prend « $quelquechose » pour une
 * référence à une autre variable et la remplace par du vide. Un haché
 * séparé par des $ y est tronqué à « scrypt », sans le moindre message
 * d'erreur — la connexion échoue alors en accusant le mot de passe.
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_LENGTH);
  const derived = await scrypt(password.normalize("NFKC"), salt, KEY_LENGTH);
  return `scrypt:${salt.toString("hex")}:${derived.toString("hex")}`;
}

/**
 * Compare un mot de passe saisi au hachage stocké.
 *
 * La comparaison passe par `timingSafeEqual` : une comparaison normale
 * s'arrête au premier octet différent, et la durée de l'appel révèle alors
 * combien d'octets étaient corrects. Mesurée assez de fois, cette durée
 * permet de reconstituer le hachage octet par octet.
 */
export async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  const parts = stored.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;

  let salt: Buffer;
  let expected: Buffer;
  try {
    salt = Buffer.from(parts[1], "hex");
    expected = Buffer.from(parts[2], "hex");
  } catch {
    return false;
  }
  if (salt.length !== SALT_LENGTH || expected.length !== KEY_LENGTH) return false;

  const derived = await scrypt(password.normalize("NFKC"), salt, KEY_LENGTH);
  return timingSafeEqual(derived, expected);
}
