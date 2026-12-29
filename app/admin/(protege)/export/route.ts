import { requireAdmin } from "@/lib/auth/admin";
import { listLeads } from "@/lib/db/admin-leads";
import { STATUS_LABELS } from "@/lib/db/lead-types";

/**
 * Export CSV des demandes.
 *
 * Un gestionnaire de route n'est PAS couvert par le layout du groupe
 * (protege) : les layouts n'entourent que les pages. D'où l'appel explicite
 * à requireAdmin(), sans lequel l'URL /admin/export livrerait les
 * coordonnées de tous les prospects à qui la demanderait.
 */

const COLUMNS = [
  "id",
  "date",
  "nom",
  "entreprise",
  "email",
  "telephone",
  "prestation",
  "forfait",
  "delai",
  "statut",
  "note_interne",
  "message",
] as const;

/**
 * Échappement CSV. Le préfixe sur = + - @ neutralise l'injection de
 * formules : sans lui, un prospect pourrait saisir `=1+1` dans un champ et
 * voir Excel l'exécuter à l'ouverture du fichier.
 */
function csvCell(value: unknown): string {
  const text = value === null || value === undefined ? "" : String(value);
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET() {
  await requireAdmin();

  const leads = await listLeads();
  if (leads === null) {
    return new Response("Base de données non connectée.", { status: 503 });
  }

  const lines = [COLUMNS.map(csvCell).join(";")];

  for (const lead of leads) {
    lines.push(
      [
        lead.id,
        lead.createdAt.toISOString(),
        lead.fullName,
        lead.company,
        lead.email,
        lead.phone,
        lead.projectType,
        lead.budgetRange,
        lead.timeline,
        STATUS_LABELS[lead.status],
        lead.adminNote,
        lead.description,
      ]
        .map(csvCell)
        .join(";"),
    );
  }

  const today = new Date().toISOString().slice(0, 10);

  // Le BOM \uFEFF force Excel à lire le fichier en UTF-8 ; sans lui, les
  // accents des messages s'affichent en caractères parasites.
  return new Response("\uFEFF" + lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="demandes-zahdigit-${today}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
