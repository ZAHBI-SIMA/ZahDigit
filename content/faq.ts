export type FaqItem = {
  question: string;
  answer: string;
};

export const faqItems: FaqItem[] = [
  {
    question: "Comment produisez-vous les vidéos ?",
    answer:
      "Nous travaillons en production créative : recherche d'angles, écriture des scripts, création des scènes, voix off, montage et sous-titrage. Cette approche nous permet de livrer rapidement plusieurs variantes d'une même campagne, à un coût bien inférieur à celui d'un tournage classique.",
  },
  {
    question: "Quelle est la différence entre UGC et publicité classique ?",
    answer:
      "Une publicité classique soigne l'image et installe une marque. L'UGC imite le contenu spontané d'un utilisateur, en vertical et sans mise en scène apparente. Le second performe généralement mieux en publicité sur les réseaux, précisément parce qu'il ne ressemble pas à une publicité.",
  },
  {
    question: "Combien coûte une campagne vidéo ?",
    answer:
      "Nos formules démarrent à 35 000 FCFA pour 2 vidéos et vont jusqu'à 180 000 FCFA pour 10 vidéos. Le tarif dépend du nombre de vidéos, du nombre d'angles publicitaires et des déclinaisons souhaitées. Les prestations de stratégie publicitaire font l'objet d'un devis séparé.",
  },
  {
    question: "Combien de corrections sont incluses ?",
    answer:
      "Chaque formule inclut une série de corrections : une pour la formule Starter, une par vidéo pour les formules Growth et Premium. Les demandes qui sortent du script validé font l'objet d'un ajustement de devis.",
  },
  {
    question: "Livrez-vous les formats adaptés à chaque plateforme ?",
    answer:
      "Oui. Chaque vidéo est livrée dans les formats nécessaires à sa diffusion : 9:16 pour TikTok, Reels et Shorts, 1:1 pour les fils d'actualité, 16:9 pour YouTube et le web. Les déclinaisons multi-plateformes sont incluses dans la formule Premium.",
  },
  {
    question: "Travaillez-vous avec des marques hors de Côte d'Ivoire ?",
    answer:
      "Oui. Notre production ne nécessitant pas de déplacement, nous travaillons à distance avec des marques situées partout, à condition de pouvoir échanger sur le brief et de valider les scripts ensemble.",
  },
];
