/** @type {import('next').NextConfig} */
const nextConfig = {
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
        // Ces pages servent du Markdown quand `Accept: text/markdown`
        // est envoyé (voir proxy.ts). Sans `Vary: Accept`, un CDN
        // mettrait en cache la première réponse reçue et la servirait
        // aux suivants : du Markdown brut à un navigateur, ou du HTML
        // complet à un agent. Next remplace l'en-tête que le proxy
        // pose, il est donc redéclaré ici, où il s'applique en dernier.
        source: "/:chemin(|services|realisations|tarifs|a-propos|contact)",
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
        // risque. Cette règle passe après la précédente pour la
        // surcharger sur ce chemin.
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
