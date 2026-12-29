import { outilsLecture, trouverOutil } from "@/lib/agent/outils";
import { siteConfig } from "@/lib/site-config";
import { isRateLimited, adresseAppelant } from "@/lib/rate-limit";

/**
 * Serveur MCP minimal, en JSON-RPC 2.0 sur HTTP.
 *
 * Il n'expose que des outils de lecture portant sur des informations
 * déjà publiques — tarifs, prestations, questions fréquentes. Rien n'y
 * écrit, rien n'y touche la base, aucune demande n'y est envoyée :
 * l'endpoint est donc ouvert, sans jeton ni quota.
 *
 * Ce choix est délibéré. Un serveur MCP ouvert qui saurait écrire
 * serait une porte d'entrée sur la base de prospects ; un serveur qui
 * ne sait que lire du contenu public ne donne accès à rien de plus que
 * le site lui-même.
 *
 * Volontairement sans SDK : le protocole tient en trois méthodes, et
 * une dépendance de plus devrait être suivie et mise à jour.
 */

/**
 * Un agent légitime enchaîne quelques appels : initialize, tools/list,
 * puis un ou deux tools/call. Soixante par minute laisse une marge
 * confortable et coupe court au martèlement. L'endpoint ne lit que des
 * données déjà publiques, mais chaque appel consomme du temps serveur.
 */
const APPELS_MAX = 60;
const FENETRE_MS = 60_000;

/** Un appel JSON-RPC légitime tient en quelques centaines d'octets. */
const TAILLE_MAX_OCTETS = 64 * 1024;

const VERSION_PROTOCOLE = "2025-06-18";
const VERSION_SERVEUR = "1.0.0";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, MCP-Protocol-Version",
} as const;

type RequeteRpc = {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: Record<string, unknown>;
};

function resultat(id: string | number | null | undefined, result: unknown) {
  return Response.json({ jsonrpc: "2.0", id: id ?? null, result }, { headers: CORS });
}

function erreur(
  id: string | number | null | undefined,
  code: number,
  message: string,
) {
  return Response.json(
    { jsonrpc: "2.0", id: id ?? null, error: { code, message } },
    { headers: CORS },
  );
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}

export async function GET() {
  // Le transport « streamable HTTP » prévoit un GET pour le canal SSE.
  // Ce serveur étant sans état, il n'en ouvre aucun : 405 est la
  // réponse attendue, et renseigne mieux qu'un 404.
  return Response.json(
    {
      error: "Ce serveur MCP ne gère que POST (JSON-RPC 2.0), sans canal SSE.",
      outils: outilsLecture.map((o) => o.name),
      carte: `${siteConfig.url}/.well-known/mcp/server-card.json`,
    },
    { status: 405, headers: { ...CORS, Allow: "POST, OPTIONS" } },
  );
}

export async function POST(requete: Request) {
  if (isRateLimited(`mcp:${adresseAppelant(requete)}`, APPELS_MAX, FENETRE_MS)) {
    return Response.json(
      { jsonrpc: "2.0", id: null, error: { code: -32029, message: "Trop d'appels. Réessayez dans une minute." } },
      { status: 429, headers: { ...CORS, "Retry-After": "60" } },
    );
  }

  // Refus avant lecture : inutile de charger un corps démesuré en
  // mémoire pour constater ensuite qu'il est invalide.
  const taille = Number(requete.headers.get("content-length") ?? 0);
  if (taille > TAILLE_MAX_OCTETS) {
    // JSON-RPC veut l'erreur dans le corps avec un 200, mais un corps
    // trop gros se refuse au niveau du transport : un 413 permet à un
    // proxy ou un CDN de couper sans lire la charge utile.
    return Response.json(
      { jsonrpc: "2.0", id: null, error: { code: -32600, message: "Requête trop volumineuse." } },
      { status: 413, headers: CORS },
    );
  }

  let corps: RequeteRpc;
  try {
    corps = await requete.json();
  } catch {
    return erreur(null, -32700, "JSON invalide.");
  }

  const { id, method, params } = corps;

  switch (method) {
    case "initialize":
      return resultat(id, {
        protocolVersion: VERSION_PROTOCOLE,
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: "zahdigit", version: VERSION_SERVEUR },
        instructions:
          "Outils en lecture seule sur les prestations et tarifs de ZahDigit, agence de production vidéo à Abidjan. Aucune demande ne peut être envoyée depuis ce serveur : orienter le visiteur vers " +
          `${siteConfig.url}/contact`,
      });

    // Notification : pas de réponse attendue, mais pas d'erreur non plus.
    case "notifications/initialized":
      return new Response(null, { status: 202, headers: CORS });

    case "ping":
      return resultat(id, {});

    case "tools/list":
      return resultat(id, {
        tools: outilsLecture.map((o) => ({
          name: o.name,
          description: o.description,
          inputSchema: o.inputSchema,
        })),
      });

    case "tools/call": {
      const nom = String(params?.name ?? "");
      const outil = trouverOutil(nom);
      if (!outil) {
        return erreur(id, -32602, `Outil inconnu : ${nom}`);
      }
      try {
        const sortie = outil.run((params?.arguments as Record<string, unknown>) ?? {});
        return resultat(id, {
          content: [{ type: "text", text: JSON.stringify(sortie, null, 2) }],
          isError: false,
        });
      } catch {
        // Le détail reste côté serveur : un message d'erreur interne
        // renseigne surtout qui cherche à sonder l'application.
        return resultat(id, {
          content: [{ type: "text", text: "L'outil a échoué." }],
          isError: true,
        });
      }
    }

    default:
      return erreur(id, -32601, `Méthode non gérée : ${method ?? "(absente)"}`);
  }
}
