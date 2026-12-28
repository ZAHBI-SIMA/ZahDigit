import Link from "next/link";

import { requireAdmin } from "@/lib/auth/admin";
import { countByStatus, listLeads } from "@/lib/db/admin-leads";
import {
  isLeadStatus,
  LEAD_STATUSES,
  STATUS_LABELS,
} from "@/lib/db/lead-types";

import { LeadCard } from "./LeadCard";

export const metadata = { title: "Demandes" };

// Les demandes changent à chaque envoi de formulaire : aucune mise en cache.
export const dynamic = "force-dynamic";

export default async function AdminDemandesPage({
  searchParams,
}: {
  searchParams: Promise<{ statut?: string }>;
}) {
  await requireAdmin();

  const { statut } = await searchParams;
  const filter = statut && isLeadStatus(statut) ? statut : undefined;

  const [leads, counts] = await Promise.all([listLeads(filter), countByStatus()]);

  // listLeads renvoie null — et non un tableau vide — quand la base n'est
  // pas configurée. La distinction compte : « aucune demande » et « je ne
  // peux pas lire les demandes » appellent des messages opposés.
  if (leads === null) {
    return (
      <div className="rounded-xl border border-orange/30 bg-orange/10 p-6">
        <h1 className="text-lg font-semibold text-orange">
          Base de données non connectée
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-white/70">
          La variable{" "}
          <code className="text-orange">SUPABASE_SERVICE_ROLE_KEY</code> est
          absente du fichier <code className="text-orange">.env.local</code>.
          Les demandes envoyées depuis le formulaire de contact ne sont ni
          enregistrées ni affichées ici tant qu&apos;elle n&apos;est pas
          renseignée. Copiez-la depuis la console Supabase (Project
          Settings &rarr; API), puis redémarrez le serveur.
        </p>
      </div>
    );
  }

  const total = Object.values(counts ?? {}).reduce((sum, n) => sum + n, 0);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Demandes de projet</h1>
          <p className="mt-1 text-sm text-white/50">
            {total} demande{total > 1 ? "s" : ""} au total
          </p>
        </div>

        <a
          href="/admin/export"
          className="rounded-full border border-white/20 px-4 py-2 text-xs font-medium text-white/70 transition hover:border-orange hover:text-orange"
        >
          Exporter en CSV
        </a>
      </div>

      <nav className="mt-6 flex flex-wrap gap-2">
        <FilterLink active={!filter} href="/admin" label="Toutes" count={total} />
        {LEAD_STATUSES.map((status) => (
          <FilterLink
            key={status}
            active={filter === status}
            href={`/admin?statut=${status}`}
            label={STATUS_LABELS[status]}
            count={counts?.[status] ?? 0}
          />
        ))}
      </nav>

      {leads.length === 0 ? (
        <p className="mt-10 rounded-xl border border-white/10 bg-white/[0.03] p-6 text-sm text-white/50">
          {filter
            ? "Aucune demande avec ce statut."
            : "Aucune demande pour le moment. Elles apparaîtront ici dès le premier envoi du formulaire de contact."}
        </p>
      ) : (
        <div className="mt-6 space-y-4">
          {leads.map((lead) => (
            <LeadCard key={lead.id} lead={lead} />
          ))}
        </div>
      )}
    </div>
  );
}

function FilterLink({
  href,
  label,
  count,
  active,
}: {
  href: string;
  label: string;
  count: number;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`rounded-full border px-4 py-1.5 text-xs font-medium transition ${
        active
          ? "border-orange bg-orange/10 text-orange"
          : "border-white/15 text-white/60 hover:border-white/40 hover:text-white"
      }`}
    >
      {label}
      <span className="ml-1.5 text-white/40">{count}</span>
    </Link>
  );
}
