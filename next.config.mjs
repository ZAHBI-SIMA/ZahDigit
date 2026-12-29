/**
 * En-têtes de sécurité appliqués à toutes les réponses.
 *
 * Aucun n'était posé jusqu'ici : le site était encadrable dans une
 * iframe, son type de contenu devinable, et son référent transmis en
 * entier à chaque lien sortant.
 *
 * La politique de contenu garde `unsafe-inline` sur les scripts :
 * Next.js injecte le script d'hydratation en ligne, et le signer
 * demanderait un nonce généré par requête — donc une page jamais
 * statique, et un surcoût réel pour un site qui n'affiche aucun contenu
 * utilisateur sans l'échapper. Les directives retenues ferment en
 * revanche les portes qui ne coûtent rien à fermer : `frame-ancestors`
 * contre l'encadrement, `form-action` contre l'exfiltration par
 * formulaire, `base-uri` contre la réécriture des liens relatifs, et
 * `object-src` contre les greffons.
 *
 * `img-src` et `media-src` acceptent https: : les visuels et vidéos des
 * réalisations sont déposés dans Supabase Storage depuis l'admin, dont
 * l'adresse change avec le projet.
 */
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob: https:",
  "font-src 'self' data:",
  "connect-src 'self' https:",
  "frame-src 'none'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");

const enTetesSecurite = [
  { key: "Content-Security-Policy", value: CSP },
  // frame-ancestors couvre déjà le cas, mais les navigateurs anciens ne
  // lisent que celui-ci.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    // Le site ne demande ni caméra, ni micro, ni position : les refuser
    // explicitement empêche un script tiers compromis de les réclamer.
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
  {
    // Deux ans, sous-domaines compris. Sans HSTS, une première visite en
    // http:// reste interceptable même si le serveur redirige ensuite.
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  { key: "X-DNS-Prefetch-Control", value: "on" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Retire « X-Powered-By: Next.js ». Annoncer son moteur et sa version
  // ne sert personne d'autre que celui qui cherche une faille connue.
  poweredByHeader: false,

  async redirects() {
    return [
      {
        // La page Méthode a été remplacée par la page Tarifs. Sans cette
        // règle, tout lien déjà partagé vers /methode tomberait en 404.
        // `permanent` émet un 308 : les moteurs transfèrent l'historique
        // de l'ancienne adresse vers la nouvelle.
        source: "/methode",
        destination: "/tarifs",
        permanent: true,
      },
      {
        // La page liste /services est devenue la section « Nos
        // prestations » de l'accueil. On ne redirige pas vers /faq :
        // des questions ne répondent pas à une recherche de
        // prestations. Les cinq fiches /services/<slug> sont intactes,
        // et cette règle ne les touche pas — elle ne vise que
        // l'adresse exacte.
        source: "/services",
        destination: "/#prestations",
        permanent: true,
      },
    ];
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: enTetesSecurite,
      },
      {
        // Ces pages servent du Markdown quand `Accept: text/markdown`
        // est envoyé (voir proxy.ts). Sans `Vary: Accept`, un CDN
        // mettrait en cache la première réponse reçue et la servirait
        // aux suivants : du Markdown brut à un navigateur, ou du HTML
        // complet à un agent. Next remplace l'en-tête que le proxy
        // pose, il est donc redéclaré ici, où il s'applique en dernier.
        source: "/:chemin(|faq|realisations|tarifs|a-propos|contact)",
        headers: [{ key: "Vary", value: "Accept" }],
      },
      {
        // Par défaut, Next.js envoie `s-maxage=31536000` sur les pages
        // prérendues : il part du principe que le CDN est purgé à chaque
        // déploiement (ce que fait Vercel, mais pas le CDN Hostinger).
        // Résultat : le CDN servait un HTML vieux de plusieurs heures qui
        // référençait des fichiers CSS/JS supprimés par le rebuild — donc
        // une page entièrement sans style. On force ici le CDN à
        // revalider le HTML régulièrement.
        source: "/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=0, s-maxage=60, stale-while-revalidate=300",
          },
        ],
      },
      {
        // Les assets sous /_next/static portent un hash de contenu dans
        // leur nom : ils peuvent être mis en cache indéfiniment sans
        // risque. Sans cette règle, la précédente leur imposerait
        // `s-maxage=60` et le CDN les redemanderait toutes les minutes.
        source: "/_next/static/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
