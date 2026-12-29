"use client";

import { useActionState } from "react";

import {
  LEAD_STATUSES,
  STATUS_LABELS,
  type AdminLead,
} from "@/lib/db/lead-types";

import { changeStatus, saveNote, type ActionResult } from "./actions";

const STATUS_STYLES: Record<string, string> = {
  new: "border-orange/40 bg-orange/10 text-orange",
  contacted: "border-sky-400/40 bg-sky-400/10 text-sky-300",
  won: "border-emerald-400/40 bg-emerald-400/10 text-emerald-300",
  lost: "border-white/20 bg-white/5 text-white/50",
};

const dateFormat = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "long",
  timeStyle: "short",
});

export function LeadCard({ lead }: { lead: AdminLead }) {
  const [statusState, statusAction, statusPending] = useActionState<
    ActionResult,
    FormData
  >(changeStatus, {});
  const [noteState, noteAction, notePending] = useActionState<
    ActionResult,
    FormData
  >(saveNote, {});

  const feedback = statusState.error ?? noteState.error ?? statusState.ok ?? noteState.ok;
  const isError = Boolean(statusState.error ?? noteState.error);

  return (
    <article className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">
            {lead.fullName}
            {lead.company ? (
              <span className="ml-2 text-sm font-normal text-white/50">
                · {lead.company}
              </span>
            ) : null}
          </h2>
          <p className="mt-1 text-xs text-white/40">
            {dateFormat.format(lead.createdAt)}
          </p>
        </div>

        <span
          className={`rounded-full border px-3 py-1 text-xs font-semibold ${
            STATUS_STYLES[lead.status] ?? STATUS_STYLES.new
          }`}
        >
          {STATUS_LABELS[lead.status]}
        </span>
      </div>

      <dl className="mt-4 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs uppercase tracking-wider text-white/40">
            Email
          </dt>
          <dd>
            <a
              href={`mailto:${lead.email}`}
              className="text-white underline-offset-2 hover:text-orange hover:underline"
            >
              {lead.email}
            </a>
          </dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wider text-white/40">
            Téléphone
          </dt>
          <dd>
            {lead.phone ? (
              <a
                href={`tel:${lead.phone.replace(/\s/g, "")}`}
                className="text-white underline-offset-2 hover:text-orange hover:underline"
              >
                {lead.phone}
              </a>
            ) : (
              <span className="text-white/30">—</span>
            )}
          </dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wider text-white/40">
            Prestation
          </dt>
          <dd className="text-white/80">{lead.projectType}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wider text-white/40">
            Forfait · Délai
          </dt>
          <dd className="text-white/80">
            {lead.budgetRange}
            {lead.timeline ? ` · ${lead.timeline}` : ""}
          </dd>
        </div>
      </dl>

      <div className="mt-4">
        <p className="text-xs uppercase tracking-wider text-white/40">Message</p>
        <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-white/70">
          {lead.description}
        </p>
      </div>

      {lead.utmSource || lead.utmCampaign ? (
        <p className="mt-3 text-xs text-white/30">
          Provenance : {lead.utmSource ?? "—"}
          {lead.utmCampaign ? ` / ${lead.utmCampaign}` : ""}
        </p>
      ) : null}

      <div className="mt-5 flex flex-wrap items-end gap-3 border-t border-white/10 pt-4">
        <form action={statusAction} className="flex items-end gap-2">
          <input type="hidden" name="id" value={lead.id} />
          <div>
            <label
              htmlFor={`status-${lead.id}`}
              className="block text-xs uppercase tracking-wider text-white/40"
            >
              Statut
            </label>
            <select
              id={`status-${lead.id}`}
              name="status"
              defaultValue={lead.status}
              className="mt-1 rounded-lg border border-white/15 bg-navy px-3 py-2 text-sm text-white outline-none focus:border-orange"
            >
              {LEAD_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={statusPending}
            className="rounded-full border border-white/20 px-4 py-2 text-xs font-medium text-white/70 transition hover:border-orange hover:text-orange disabled:opacity-50"
          >
            {statusPending ? "…" : "Enregistrer"}
          </button>
        </form>
      </div>

      <form action={noteAction} className="mt-4">
        <input type="hidden" name="id" value={lead.id} />
        <label
          htmlFor={`note-${lead.id}`}
          className="block text-xs uppercase tracking-wider text-white/40"
        >
          Note interne
        </label>
        <textarea
          id={`note-${lead.id}`}
          name="note"
          rows={2}
          defaultValue={lead.adminNote ?? ""}
          maxLength={5000}
          placeholder="Compte-rendu d'appel, prix proposé…"
          className="mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/25 outline-none focus:border-orange"
        />
        <button
          type="submit"
          disabled={notePending}
          className="mt-2 rounded-full border border-white/20 px-4 py-1.5 text-xs font-medium text-white/70 transition hover:border-orange hover:text-orange disabled:opacity-50"
        >
          {notePending ? "…" : "Enregistrer la note"}
        </button>
      </form>

      {feedback ? (
        <p
          role="status"
          className={`mt-3 text-xs ${isError ? "text-red-300" : "text-emerald-300"}`}
        >
          {feedback}
        </p>
      ) : null}
    </article>
  );
}
