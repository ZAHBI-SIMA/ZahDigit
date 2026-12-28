/**
 * Nature d'une source vidéo, une fois son URL analysée.
 *
 * - `file`  : fichier lisible directement (Firebase Storage, Supabase
 *             Storage, CDN, ou fichier local dans public/).
 * - `embed` : plateforme fournissant un lecteur en iframe.
 * - `link`  : plateforme sans intégration fiable (TikTok, Instagram) ;
 *             on renvoie vers la publication d'origine.
 */
export type VideoSource =
  | { kind: "file"; src: string }
  | { kind: "embed"; src: string; title: string }
  | { kind: "link"; src: string };

/** Extensions de fichiers vidéo lisibles nativement par les navigateurs. */
const VIDEO_FILE = /\.(mp4|webm|mov|m4v)(?:$|\?)/i;

/**
 * Déduit d'une URL la façon de lire la vidéo.
 *
 * Toute la connaissance des hébergeurs est concentrée ici : les composants
 * d'affichage n'ont pas à savoir d'où vient la vidéo. Changer de solution
 * d'hébergement ne demande donc que de remplacer l'URL dans
 * `content/realisations.ts`, sans toucher au rendu.
 */
export function resolveVideoSource(url: string): VideoSource {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    // Pas une URL absolue : chemin relatif servi depuis public/
    return { kind: "file", src: url };
  }

  const host = parsed.hostname.replace(/^www\./, "");

  // YouTube, y compris les Shorts. On utilise le domaine « nocookie »,
  // qui ne dépose pas de traceur publicitaire tant que rien n'est lu.
  if (host === "youtube.com" || host === "m.youtube.com") {
    const id =
      parsed.searchParams.get("v") ??
      parsed.pathname.split("/").filter(Boolean).pop();
    if (id) {
      return {
        kind: "embed",
        src: `https://www.youtube-nocookie.com/embed/${id}`,
        title: "Lecteur vidéo YouTube",
      };
    }
  }

  if (host === "youtu.be") {
    const id = parsed.pathname.split("/").filter(Boolean)[0];
    if (id) {
      return {
        kind: "embed",
        src: `https://www.youtube-nocookie.com/embed/${id}`,
        title: "Lecteur vidéo YouTube",
      };
    }
  }

  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const id = parsed.pathname.split("/").filter(Boolean).find((p) => /^\d+$/.test(p));
    if (id) {
      return {
        kind: "embed",
        src: `https://player.vimeo.com/video/${id}`,
        title: "Lecteur vidéo Vimeo",
      };
    }
  }

  // Fichier direct. Firebase Storage n'expose pas toujours l'extension dans
  // le chemin, mais signe ses URL de lecture avec « alt=media » ; Supabase
  // Storage, lui, conserve le nom de fichier complet.
  if (VIDEO_FILE.test(parsed.pathname) || parsed.searchParams.get("alt") === "media") {
    return { kind: "file", src: url };
  }

  return { kind: "link", src: url };
}
