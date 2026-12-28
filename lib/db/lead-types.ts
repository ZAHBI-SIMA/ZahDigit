/**
 * Types et libellés des demandes, sans aucune dépendance serveur.
 *
 * Ce fichier est séparé de lib/db/admin-leads.ts pour une raison précise :
 * un composant client qui importe une seule constante d'un module entraîne
 * tout ce module dans le paquet envoyé au navigateur. admin-leads.ts
 * importe `pg`, qui a besoin de `net`, `tls` et `fs` — introuvables dans un
 * navigateur, d'où un échec de compilation. Ici, rien de tel.
 */

export const LEAD_STATUSES = ["new", "contacted", "won", "lost"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const STATUS_LABELS: Record<LeadStatus, string> = {
  new: "Nouvelle",
  contacted: "Contactée",
  won: "Gagnée",
  lost: "Perdue",
};

export function isLeadStatus(value: string): value is LeadStatus {
  return (LEAD_STATUSES as readonly string[]).includes(value);
}

export type AdminLead = {
  id: number;
  createdAt: Date;
  fullName: string;
  company: string | null;
  email: string;
  phone: string | null;
  projectType: string;
  budgetRange: string;
  timeline: string | null;
  description: string;
  status: LeadStatus;
  adminNote: string | null;
  utmSource: string | null;
  utmCampaign: string | null;
};
