import type { Metadata } from "next";
import { siteConfig } from "@/lib/site-config";

/**
 * Construit les métadonnées d'une page publique.
 *
 * Next hérite bien le titre et la description du layout racine, mais pas
 * de façon utile pour le partage : sans surcharge explicite, `openGraph`
 * garde les valeurs de la racine, et partager /tarifs sur WhatsApp ou
 * Facebook affiche le titre de l'accueil. L'héritage donne donc
 * l'illusion que les pages sont renseignées alors qu'elles se
 * ressemblent toutes là où ça compte.
 *
 * Cette fonction dérive openGraph et twitter du titre et de la
 * description de la page : impossible d'oublier l'un en changeant
 * l'autre.
 *
 * `titreComplet` sert aux réseaux sociaux, où aucun gabarit ne
 * s'applique : « Tarifs et forfaits » seul n'y dit pas de qui il s'agit.
 */
export function metadonneesPage({
  titre,
  description,
  chemin,
  image,
  indexable = true,
}: {
  /** Titre de la page, sans « | ZahDigit » : le gabarit racine l'ajoute. */
  titre: string;
  /** 140 à 160 caractères : au-delà, Google tronque. */
  description: string;
  /** Chemin canonique, par exemple "/tarifs". */
  chemin: string;
  /** Visuel de partage propre à la page ; sinon celui du site. */
  image?: string;
  /** false pour les pages sans valeur de recherche. */
  indexable?: boolean;
}): Metadata {
  const titreComplet = `${titre} | ${siteConfig.name}`;
  const visuel = image ?? siteConfig.ogImage;

  return {
    title: titre,
    description,
    alternates: { canonical: chemin },
    robots: indexable
      ? { index: true, follow: true }
      : { index: false, follow: true },
    openGraph: {
      type: "website",
      locale: siteConfig.locale,
      url: `${siteConfig.url}${chemin === "/" ? "" : chemin}`,
      siteName: siteConfig.name,
      title: titreComplet,
      description,
      images: [{ url: visuel, width: 1200, height: 630, alt: titreComplet }],
    },
    twitter: {
      card: "summary_large_image",
      title: titreComplet,
      description,
      images: [visuel],
    },
  };
}
