import { z } from "zod";
import { projectTypes, planOptions } from "@/content/contact-options";

export const contactSchema = z.object({
  // Toutes les chaînes sont bornées. Sans maximum, un robot pouvait
  // poster plusieurs mégaoctets par champ : la demande partait en base,
  // l'export CSV devenait inexploitable, et zod lui-même consommait la
  // mémoire du serveur en validant la chaîne. Les bornes sont larges —
  // elles n'arrêtent pas un visiteur, seulement un abus.
  fullName: z
    .string()
    .trim()
    .min(2, "Indiquez votre nom complet.")
    .max(100, "Nom trop long (100 caractères maximum)."),
  company: z.string().trim().max(120, "Nom d'entreprise trop long.").optional(),
  email: z
    .string()
    .trim()
    .max(254, "Adresse email trop longue.")
    .email("Adresse email invalide."),
  phone: z.string().trim().max(30, "Numéro trop long.").optional(),
  projectType: z.enum(projectTypes, {
    message: "Sélectionnez un type de projet.",
  }),
  // La clé reste `budget` (colonne `budget_range` en base) : le champ a
  // changé de libellé et de valeurs, pas de rôle. Renommer la colonne
  // imposerait une migration et casserait l'export des demandes déjà
  // enregistrées.
  // `refine` et non `z.enum` : la liste porte les montants réels des
  // forfaits, elle est donc calculée et non littérale. z.enum n'accepte
  // qu'un tuple littéral, ce qui obligerait à recopier les prix ici.
  budget: z
    .string()
    .max(100)
    .refine((valeur) => planOptions.includes(valeur), {
      message: "Sélectionnez un forfait.",
    }),
  timeline: z.string().trim().max(120, "Échéance trop longue.").optional(),
  description: z
    .string()
    .trim()
    .min(20, "Décrivez votre projet en quelques phrases (20 caractères minimum).")
    .max(5000, "Description trop longue (5 000 caractères maximum)."),
  consent: z.literal(true, {
    message: "Le consentement RGPD est requis pour envoyer votre demande.",
  }),
  // Honeypot — doit rester vide pour un humain. Rempli, il signale un robot ;
  // vérifié après la validation (pas de contrainte ici pour ne pas bloquer
  // le parsing et révéler le piège via un message d'erreur).
  company_website: z.string().max(200).optional(),
  // Horodatage d'affichage du formulaire, utilisé côté serveur pour détecter une soumission trop rapide.
  formRenderedAt: z.number().optional(),
  utmSource: z.string().max(200).optional(),
  utmMedium: z.string().max(200).optional(),
  utmCampaign: z.string().max(200).optional(),
  utmContent: z.string().max(200).optional(),
  utmTerm: z.string().max(200).optional(),
});

export type ContactFormValues = z.infer<typeof contactSchema>;
