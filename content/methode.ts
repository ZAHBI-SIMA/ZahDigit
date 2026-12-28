export type MethodStep = {
  number: string;
  title: string;
  items: string[];
  deliverable: string;
};

/** Étapes de production, du brief à la livraison */
export const methodSteps: MethodStep[] = [
  {
    number: "01",
    title: "Brief & objectif",
    items: [
      "Produit ou service à promouvoir",
      "Audience visée",
      "Plateformes de diffusion",
      "Action attendue du spectateur",
      "Formule et délais",
    ],
    deliverable: "Cadrage validé",
  },
  {
    number: "02",
    title: "Angles & scripts",
    items: [
      "Recherche d'angles publicitaires",
      "Écriture des accroches",
      "Scripts orientés conversion",
      "Choix du ton et du rythme",
    ],
    deliverable: "Scripts validés",
  },
  {
    number: "03",
    title: "Création des scènes",
    items: [
      "Direction artistique",
      "Génération et sélection des visuels",
      "Cohérence de marque",
      "Déclinaison des variantes",
    ],
    deliverable: "Scènes approuvées",
  },
  {
    number: "04",
    title: "Montage & voix",
    items: [
      "Montage rythmé",
      "Voix off",
      "Sous-titres",
      "Habillage graphique",
      "Musique et effets sonores",
    ],
    deliverable: "Première version",
  },
  {
    number: "05",
    title: "Corrections & livraison",
    items: [
      "Série de corrections incluse",
      "Déclinaisons 9:16, 1:1 et 16:9",
      "Export aux normes des plateformes",
      "Fichiers prêts à publier",
    ],
    deliverable: "Vidéos livrées",
  },
];
