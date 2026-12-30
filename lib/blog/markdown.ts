/**
 * Convertit le Markdown d'un article en HTML.
 *
 * Écrit à la main plutôt qu'avec une bibliothèque, pour une raison de
 * sécurité : convertir du Markdown en HTML est une opération qui
 * produit des balises, et la plupart des convertisseurs laissent passer
 * le HTML brut présent dans la source. Il faut alors un assainisseur en
 * aval, donc deux dépendances à suivre, et une faille dès que l'une des
 * deux prend du retard.
 *
 * Ici, tout le texte est échappé d'abord, et seules les balises que ce
 * fichier écrit lui-même apparaissent dans la sortie. Un article
 * contenant `<script>` affiche les caractères `<script>` ; il ne peut
 * pas en produire un. La liste des balises possibles est close par
 * construction, pas par filtrage.
 *
 * L'auteur des articles est l'administrateur du site, pas un visiteur —
 * le risque était donc faible. Mais un compte admin compromis ne doit
 * pas donner en prime l'exécution de code chez chaque lecteur.
 *
 * Syntaxe reconnue : titres ## et ###, **gras**, *italique*, `code`,
 * [liens](url), ![images](url), listes - et 1., > citations, ---, et
 * paragraphes séparés par une ligne vide.
 */

function echapper(texte: string): string {
  return texte
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * N'accepte qu'une adresse http(s), un chemin interne, une ancre ou un
 * mailto. Tout le reste devient « # » : `javascript:`, `data:` et
 * `vbscript:` exécutent du code au clic, et un schéma inconnu n'a
 * aucune raison d'apparaître dans un article.
 */
function urlSure(url: string): string {
  const propre = url.trim();
  if (/^https?:\/\//i.test(propre)) return propre;
  if (/^mailto:[^\s<>]+@[^\s<>]+$/i.test(propre)) return propre;
  if (/^\/[^/\\]/.test(propre) || propre === "/") return propre;
  if (/^#[\w-]+$/.test(propre)) return propre;
  return "#";
}

/** Rendu des marques internes à une ligne, sur du texte déjà échappé. */
function enLigne(texte: string): string {
  let s = texte;

  // Les images d'abord : leur syntaxe contient celle des liens.
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, altBrut: string, url: string) => {
    const src = urlSure(url);
    // Le texte alternatif part dans un attribut. Il est déjà échappé —
    // une entité &quot; ne ferme pas l'attribut — mais on retire quand
    // même guillemets et retours à la ligne : prouver qu'une valeur est
    // inoffensive demande de raisonner sur l'analyseur du navigateur,
    // alors que la rendre impossible ne demande rien.
    const alt = altBrut
      .replace(/&quot;|&#39;/g, "")
      .replace(/[\r\n]+/g, " ")
      .trim();
    if (src === "#") return alt;
    // loading="lazy" : les images d'un article sont presque toutes
    // sous la ligne de flottaison.
    return `<img src="${src}" alt="${alt}" loading="lazy" class="my-6 w-full rounded-xl" />`;
  });

  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, libelle: string, url: string) => {
    const href = urlSure(url);
    const externe = /^https?:\/\//i.test(href);
    // noopener : sans lui, la page ouverte peut manipuler celle-ci par
    // window.opener.
    const attributs = externe
      ? ' target="_blank" rel="noopener noreferrer"'
      : "";
    return `<a href="${href}"${attributs} class="font-medium text-orange underline underline-offset-4 hover:text-navy">${libelle}</a>`;
  });

  s = s.replace(/`([^`]+)`/g, '<code class="rounded bg-light-gray px-1.5 py-0.5 text-[0.9em]">$1</code>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong class="font-semibold text-navy">$1</strong>');
  s = s.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');

  return s;
}

export function markdownVersHtml(source: string): string {
  const lignes = echapper(source).replace(/\r\n/g, "\n").split("\n");
  const sortie: string[] = [];

  let paragraphe: string[] = [];
  let liste: { type: "ul" | "ol"; elements: string[] } | null = null;
  let citation: string[] = [];

  function viderParagraphe() {
    if (paragraphe.length === 0) return;
    sortie.push(
      `<p class="mt-5 text-base leading-relaxed text-gray">${enLigne(paragraphe.join(" "))}</p>`,
    );
    paragraphe = [];
  }

  function viderListe() {
    if (!liste) return;
    const classe =
      liste.type === "ul"
        ? "mt-5 list-disc space-y-2 pl-6 text-base leading-relaxed text-gray"
        : "mt-5 list-decimal space-y-2 pl-6 text-base leading-relaxed text-gray";
    const items = liste.elements.map((e) => `<li>${enLigne(e)}</li>`).join("");
    sortie.push(`<${liste.type} class="${classe}">${items}</${liste.type}>`);
    liste = null;
  }

  function viderCitation() {
    if (citation.length === 0) return;
    sortie.push(
      `<blockquote class="mt-6 border-l-4 border-orange bg-light-gray/60 py-3 pl-5 pr-4 text-base italic leading-relaxed text-navy">${enLigne(citation.join(" "))}</blockquote>`,
    );
    citation = [];
  }

  function toutVider() {
    viderParagraphe();
    viderListe();
    viderCitation();
  }

  for (const brute of lignes) {
    const ligne = brute.trimEnd();

    if (ligne.trim() === "") {
      toutVider();
      continue;
    }

    const titre3 = ligne.match(/^###\s+(.*)$/);
    if (titre3) {
      toutVider();
      sortie.push(
        `<h3 class="mt-10 text-xl font-bold text-navy">${enLigne(titre3[1])}</h3>`,
      );
      continue;
    }

    const titre2 = ligne.match(/^##\s+(.*)$/);
    if (titre2) {
      toutVider();
      // h2 et h3 seulement : le h1 de la page est le titre de l'article,
      // et deux h1 brouillent le plan du document pour les moteurs et
      // pour les lecteurs d'écran.
      sortie.push(
        `<h2 class="mt-12 text-2xl font-bold text-navy sm:text-3xl">${enLigne(titre2[1])}</h2>`,
      );
      continue;
    }

    if (/^(---|\*\*\*|___)\s*$/.test(ligne)) {
      toutVider();
      sortie.push('<hr class="my-10 border-light-gray" />');
      continue;
    }

    const puce = ligne.match(/^[-*]\s+(.*)$/);
    if (puce) {
      viderParagraphe();
      viderCitation();
      if (liste?.type !== "ul") {
        viderListe();
        liste = { type: "ul", elements: [] };
      }
      liste.elements.push(puce[1]);
      continue;
    }

    const numero = ligne.match(/^\d+[.)]\s+(.*)$/);
    if (numero) {
      viderParagraphe();
      viderCitation();
      if (liste?.type !== "ol") {
        viderListe();
        liste = { type: "ol", elements: [] };
      }
      liste.elements.push(numero[1]);
      continue;
    }

    const cite = ligne.match(/^&gt;\s?(.*)$/);
    if (cite) {
      viderParagraphe();
      viderListe();
      citation.push(cite[1]);
      continue;
    }

    viderListe();
    viderCitation();
    paragraphe.push(ligne.trim());
  }

  toutVider();
  return sortie.join("\n");
}

/**
 * Temps de lecture en minutes.
 *
 * 200 mots par minute : moyenne basse pour du français courant, ce qui
 * évite d'annoncer trois minutes pour un texte qui en prend cinq.
 */
export function tempsDeLecture(markdown: string): number {
  const mots = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(mots / 200));
}
