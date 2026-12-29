"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { outilsLecture } from "@/lib/agent/outils";
import { pricingPlans, formatPrice } from "@/content/offres";

/**
 * Déclare les outils WebMCP de la page aux agents qui s'exécutent dans
 * le navigateur du visiteur.
 *
 * `navigator.modelContext` est une API récente et encore peu répandue :
 * tout est conditionné à sa présence, et son absence ne produit ni
 * erreur ni avertissement. Pour un visiteur ordinaire, ce composant ne
 * fait rien.
 *
 * Les outils de lecture viennent de lib/agent/outils, partagés avec le
 * serveur MCP de /api/mcp : un agent obtient les mêmes réponses qu'il
 * passe par la page ou par l'endpoint.
 *
 * Règle tenue : **aucun outil n'écrit**. Le seul qui agisse ouvre le
 * formulaire pré-rempli ; la soumission reste un geste du visiteur. Un
 * outil qui enverrait la demande permettrait à un agent de s'engager à
 * sa place et remplirait la base de sollicitations non validées.
 */

type OutilMcp = {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (entree: Record<string, unknown>) => Promise<{
    content: { type: "text"; text: string }[];
  }>;
};

type ContexteModele = {
  registerTool?: (outil: OutilMcp) => void | (() => void);
};

const reponse = (valeur: unknown) => ({
  content: [
    {
      type: "text" as const,
      text: typeof valeur === "string" ? valeur : JSON.stringify(valeur, null, 2),
    },
  ],
});

export function WebMcpTools() {
  const router = useRouter();

  useEffect(() => {
    const contexte = (navigator as Navigator & { modelContext?: ContexteModele })
      .modelContext;
    if (!contexte?.registerTool) return;

    const outils: OutilMcp[] = [
      ...outilsLecture.map((outil) => ({
        name: outil.name,
        description: outil.description,
        inputSchema: outil.inputSchema as Record<string, unknown>,
        execute: async (entree: Record<string, unknown>) =>
          reponse(outil.run(entree ?? {})),
      })),
      {
        name: "zahdigit_preparer_demande_devis",
        description:
          "Ouvre le formulaire de contact de ZahDigit avec le forfait déjà sélectionné. N'envoie AUCUNE demande : le visiteur complète et valide lui-même.",
        inputSchema: {
          type: "object",
          properties: {
            forfait: {
              type: "string",
              enum: pricingPlans.map((p) => p.slug),
              description: "Identifiant du forfait : starter, growth ou premium.",
            },
          },
          required: ["forfait"],
          additionalProperties: false,
        },
        execute: async (entree) => {
          const forfait = pricingPlans.find((p) => p.slug === String(entree?.forfait ?? ""));
          if (!forfait) {
            return reponse(
              `Forfait inconnu. Valeurs acceptées : ${pricingPlans.map((p) => p.slug).join(", ")}.`,
            );
          }
          router.push(`/contact?forfait=${forfait.slug}`);
          return reponse(
            `Formulaire ouvert avec le forfait ${forfait.name} (${formatPrice(forfait.price)}) pré-sélectionné. La demande n'est pas envoyée : le visiteur doit la compléter et la valider.`,
          );
        },
      },
    ];

    const retraits = outils
      .map((outil) => contexte.registerTool?.(outil))
      .filter((r): r is () => void => typeof r === "function");

    return () => retraits.forEach((retirer) => retirer());
  }, [router]);

  return null;
}
