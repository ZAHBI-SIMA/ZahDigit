import { randomBytes, scrypt as scryptCallback } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { promisify } from "node:util";

/**
 * Génère le haché à coller dans ADMIN_PASSWORD_HASH (.env.local).
 *
 *   npm run admin:hash
 *
 * Le mot de passe est demandé sur l'entrée standard et non passé en
 * argument : un argument de ligne de commande reste dans l'historique du
 * terminal et est visible par les autres processus de la machine.
 */

const scrypt = promisify(scryptCallback);

const rl = createInterface({ input: process.stdin, output: process.stdout });
const password = await rl.question("Nouveau mot de passe administrateur : ");
rl.close();

if (password.length < 12) {
  console.error("\nTrop court : 12 caractères minimum.");
  process.exit(1);
}

const salt = randomBytes(16);
const key = await scrypt(password.normalize("NFKC"), salt, 64);

// Séparateur « : » et jamais « $ » : Next passe .env par dotenv-expand,
// qui tronquerait silencieusement une valeur contenant des $.
console.log(
  `\nADMIN_PASSWORD_HASH=scrypt:${salt.toString("hex")}:${key.toString("hex")}`,
);
