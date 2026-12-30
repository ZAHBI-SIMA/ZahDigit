import { NextRequest, NextResponse } from "next/server";
import { commentSchema } from "@/lib/validations/comment.schema";
import { isRateLimited, adresseAppelant } from "@/lib/rate-limit";
import {
  articlePublieParSlug,
  empreinteAdresse,
  enregistrerCommentaire,
} from "@/lib/db/blog";

/**
 * Dépôt d'un commentaire par un visiteur.
 *
 * Quatre filtres avant la base : débit, taille, honeypot et délai
 * minimal. Aucun n'arrête un attaquant décidé, mais ensemble ils
 * écartent l'essentiel du spam automatisé — et la modération a priori
 * fait le reste : rien n'est visible avant approbation.
 */

const TAILLE_MAX_OCTETS = 16 * 1024;

/** Trois commentaires par quart d'heure : une conversation, pas un flux. */
const COMMENTAIRES_MAX = 3;
const FENETRE_MS = 15 * 60 * 1000;

/** Un humain met plus de trois secondes à écrire dix caractères. */
const DELAI_MINIMAL_MS = 3000;

export async function POST(request: NextRequest) {
  const adresse = adresseAppelant(request);

  if (isRateLimited(`commentaire:${adresse}`, COMMENTAIRES_MAX, FENETRE_MS)) {
    return NextResponse.json(
      { error: "Trop de commentaires envoyés. Réessayez dans un moment." },
      { status: 429 },
    );
  }

  const taille = Number(request.headers.get("content-length") ?? 0);
  if (taille > TAILLE_MAX_OCTETS) {
    return NextResponse.json(
      { error: "Commentaire trop volumineux." },
      { status: 413 },
    );
  }

  let charge: unknown;
  try {
    charge = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Requête invalide." },
      { status: 400 },
    );
  }

  const analyse = commentSchema.safeParse(charge);
  if (!analyse.success) {
    return NextResponse.json(
      {
        error: "Commentaire invalide.",
        issues: analyse.error.flatten(),
      },
      { status: 400 },
    );
  }

  const valeurs = analyse.data;

  // Honeypot et délai : on répond un succès sans rien enregistrer. Dire
  // « rejeté » à un robot lui apprend quel champ éviter au prochain
  // essai ; le laisser croire au succès ne lui apprend rien.
  const robot =
    Boolean(valeurs.website?.trim()) ||
    (valeurs.renderedAt !== undefined &&
      Date.now() - valeurs.renderedAt < DELAI_MINIMAL_MS);

  if (robot) {
    return NextResponse.json({ success: true });
  }

  const erreur = await enregistrerCommentaire({
    postId: valeurs.postId,
    authorName: valeurs.authorName,
    authorEmail: valeurs.authorEmail,
    body: valeurs.body,
    ipHash: empreinteAdresse(adresse),
  });

  if (erreur) {
    console.error("[commentaire] enregistrement impossible :", erreur);
    return NextResponse.json(
      { error: "Impossible d'enregistrer votre commentaire pour le moment." },
      { status: 500 },
    );
  }

  return NextResponse.json({ success: true });
}

/**
 * L'identifiant d'article arrive du navigateur : un visiteur peut en
 * inventer un. La contrainte de clé étrangère rejette un identifiant
 * inexistant, mais pas celui d'un brouillon — d'où cette vérification
 * exposée pour le rendu serveur, qui n'accepte que les articles
 * réellement publiés.
 */
export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("slug");
  if (!slug) return NextResponse.json({ error: "slug requis" }, { status: 400 });

  const article = await articlePublieParSlug(slug);
  if (!article) return NextResponse.json({ error: "introuvable" }, { status: 404 });

  return NextResponse.json({ postId: article.id });
}
