import { z } from "zod";

/**
 * Validation d'un commentaire de visiteur.
 *
 * Toutes les chaînes sont bornées, comme sur le formulaire de contact :
 * sans maximum, un robot peut poster plusieurs mégaoctets par champ.
 * Les bornes sont larges — 4 000 caractères laissent place à un
 * commentaire long sans ouvrir la porte à un abus.
 */
export const commentSchema = z.object({
  postId: z.number().int().positive(),
  authorName: z
    .string()
    .trim()
    .min(2, "Indiquez votre nom.")
    .max(80, "Nom trop long (80 caractères maximum)."),
  authorEmail: z
    .string()
    .trim()
    .max(254, "Adresse email trop longue.")
    .email("Adresse email invalide."),
  body: z
    .string()
    .trim()
    .min(10, "Votre commentaire est trop court (10 caractères minimum).")
    .max(4000, "Commentaire trop long (4 000 caractères maximum)."),
  // Honeypot : invisible du visiteur, rempli par un robot qui remplit
  // tous les champs d'un formulaire. Vérifié après la validation, pour
  // ne pas révéler le piège par un message d'erreur.
  website: z.string().max(200).optional(),
  // Horodatage d'affichage, pour repérer une soumission instantanée.
  renderedAt: z.number().optional(),
});

export type CommentFormValues = z.infer<typeof commentSchema>;
