import { pricingPlans, pricingAddOn, formatPrice } from "@/content/offres";
import { services } from "@/content/services";
import { faqItems } from "@/content/faq";
import { siteConfig } from "@/lib/site-config";

/**
 * Outils exposés aux agents, en lecture seule.
 *
 * Source unique : le même tableau alimente les outils WebMCP déclarés
 * dans le navigateur et le serveur MCP HTTP de /api/mcp. Les décrire
 * deux fois reviendrait à garantir qu'ils divergent.
 *
 * Tous ces outils lisent des données déjà publiques sur le site. Aucun
 * n'écrit, aucun ne touche à la base, aucun n'envoie de demande :
 * l'endpoint est donc ouvert sans risque.
 */

export type OutilAgent = {
  name: string;
  description: string;
  inputSchema: {
    type: "object";
    properties: Record<string, unknown>;
    required?: string[];
    additionalProperties: false;
  };
  run: (entree: Record<string, unknown>) => unknown;
};

export const outilsLecture: OutilAgent[] = [
  {
    name: "zahdigit_obtenir_tarifs",
    description:
      "Renvoie les forfaits de production vidéo de ZahDigit avec leur prix en FCFA et ce que chacun comprend.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    run: () => ({
      devise: "XOF (FCFA)",
      forfaits: pricingPlans.map((p) => ({
        identifiant: p.slug,
        nom: p.name,
        prix: p.price,
        prixFormate: formatPrice(p.price),
        pourQui: p.audience,
        comprend: p.features,
        lienDemande: `${siteConfig.url}/contact?forfait=${p.slug}`,
      })),
      optionComplementaire: {
        nom: pricingAddOn.name,
        description: pricingAddOn.description,
        tarification: pricingAddOn.note,
      },
    }),
  },
  {
    name: "zahdigit_obtenir_prestations",
    description:
      "Renvoie les prestations de ZahDigit : publicité vidéo, contenu UGC, contenu réseaux sociaux, motion design, solutions digitales.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    run: () =>
      services.map((s) => ({
        identifiant: s.slug,
        nom: s.name,
        format: s.format,
        description: s.description,
        comprend: s.items,
        page: `${siteConfig.url}/services/${s.slug}`,
      })),
  },
  {
    name: "zahdigit_repondre_question_frequente",
    description:
      "Cherche une réponse dans la foire aux questions de ZahDigit (délais, corrections, formats livrés, zone d'intervention, tarifs).",
    inputSchema: {
      type: "object",
      properties: {
        question: { type: "string", description: "La question posée, en français." },
      },
      required: ["question"],
      additionalProperties: false,
    },
    run: (entree) => {
      const demande = String(entree.question ?? "").toLowerCase();
      const mots = demande.split(/[^a-zà-ÿ0-9]+/i).filter((m) => m.length > 3);
      const score = (t: string) => {
        const b = t.toLowerCase();
        return mots.filter((m) => b.includes(m)).length;
      };
      const meilleur = faqItems
        .map((f) => ({ f, s: score(`${f.question} ${f.answer}`) }))
        .sort((a, b) => b.s - a.s)[0];

      if (!meilleur || meilleur.s === 0) {
        return {
          trouve: false,
          message: `Aucune réponse préétablie ne correspond. Écrire à ${siteConfig.email}.`,
          toutesLesQuestions: faqItems.map((f) => f.question),
        };
      }
      return { trouve: true, question: meilleur.f.question, reponse: meilleur.f.answer };
    },
  },
];

export function trouverOutil(nom: string): OutilAgent | undefined {
  return outilsLecture.find((o) => o.name === nom);
}
