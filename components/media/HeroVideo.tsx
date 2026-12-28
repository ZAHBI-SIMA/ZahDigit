"use client";

import { useRef, useState } from "react";

/**
 * Lecteur de la vidéo vitrine du hero.
 *
 * Contraintes navigateur : la lecture automatique n'est autorisée que si la
 * vidéo est muette (`muted`), et iOS exige `playsInline` sinon la vidéo passe
 * en plein écran natif au démarrage. Le bouton son existe parce que le son
 * fait partie du livrable d'une agence publicitaire — le couper entièrement
 * reviendrait à montrer la moitié du travail.
 */
export function HeroVideo() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [muted, setMuted] = useState(true);

  function toggleSound() {
    const video = videoRef.current;
    if (!video) return;
    const next = !video.muted;
    video.muted = next;
    setMuted(next);
    // Un navigateur peut avoir mis la lecture en pause ; on la relance.
    if (!next) void video.play().catch(() => undefined);
  }

  return (
    <div className="group relative aspect-[9/16] overflow-hidden rounded-2xl border border-white/10 bg-navy shadow-2xl shadow-black/40">
      <video
        ref={videoRef}
        className="h-full w-full object-cover"
        src="/videos/hero-ugc.mp4"
        autoPlay
        loop
        muted
        playsInline
        poster="/videos/hero-ugc-poster.jpg"
        preload="metadata"
        aria-label="Exemple de contenu UGC produit par ZahDigit"
      />

      {/* Dégradé bas : garantit le contraste du badge et du bouton */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-navy/80 to-transparent"
      />

      <div className="absolute left-3 top-3 rounded bg-navy/80 px-2 py-1 text-[0.65rem] font-semibold uppercase tracking-wider text-orange backdrop-blur-sm">
        UGC · 9:16
      </div>

      <button
        type="button"
        onClick={toggleSound}
        aria-pressed={!muted}
        className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-navy/70 text-white backdrop-blur-sm transition hover:border-orange hover:text-orange focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange"
      >
        <span className="sr-only">
          {muted ? "Activer le son de la vidéo" : "Couper le son de la vidéo"}
        </span>
        {muted ? (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M11 5 6 9H2v6h4l5 4V5Z" />
            <path d="m23 9-6 6" />
            <path d="m17 9 6 6" />
          </svg>
        ) : (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M11 5 6 9H2v6h4l5 4V5Z" />
            <path d="M15.5 8.5a5 5 0 0 1 0 7" />
            <path d="M19 5a9 9 0 0 1 0 14" />
          </svg>
        )}
      </button>
    </div>
  );
}
