/**
 * Lecteur d'une vidéo vitrine du hero.
 *
 * Contraintes navigateur : la lecture automatique n'est autorisée que si la
 * vidéo est muette (`muted`), et iOS exige `playsInline` sinon la vidéo passe
 * en plein écran natif au démarrage.
 *
 * Le son est définitivement coupé, et aucun bouton ne permet de l'activer.
 * Trois vidéos jouent côte à côte : le visiteur n'a pas demandé à en
 * entendre une, et un bouton son sur chacune encombrait la vitrine d'un
 * contrôle dont la mauvaise manipulation est bien plus coûteuse que
 * l'absence. Le son du travail de l'agence s'écoute sur la fiche d'une
 * réalisation, où le visiteur l'a choisie.
 *
 * Sans état ni écouteur d'événement, le composant n'a plus besoin de
 * s'exécuter côté client : il est rendu une fois sur le serveur. C'est
 * autant de JavaScript en moins au chargement d'une page déjà lourde de
 * trois vidéos.
 *
 * Le hero en affiche plusieurs, de formats différents : c'est la
 * démonstration la plus directe qu'une agence sait livrer aussi bien du
 * vertical pour les réseaux que du carré ou du paysage.
 */
export function HeroVideo({
  src,
  poster,
  badge,
  label,
  ratio = "9/16",
  className = "",
}: {
  src: string;
  poster: string;
  /** Format annoncé en pastille, par exemple « UGC · 9:16 ». */
  badge: string;
  /** Description pour les lecteurs d'écran. */
  label: string;
  ratio?: "9/16" | "1/1" | "16/9";
  className?: string;
}) {
  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-navy shadow-2xl shadow-black/40 ${className}`}
      style={{ aspectRatio: ratio.replace("/", " / ") }}
    >
      <video
        className="h-full w-full object-cover"
        src={src}
        autoPlay
        loop
        muted
        playsInline
        poster={poster}
        preload="metadata"
        aria-label={label}
      />

      {/* Dégradé bas : garantit le contraste du badge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-navy/80 to-transparent"
      />

      <div className="absolute left-3 top-3 rounded bg-navy/80 px-2 py-1 text-[0.65rem] font-semibold uppercase tracking-wider text-orange backdrop-blur-sm">
        {badge}
      </div>
    </div>
  );
}
