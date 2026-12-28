import Link from "next/link";
import type { Service } from "@/content/services";

export function ServiceCard({ service }: { service: Service }) {
  return (
    <Link
      href={`/services/${service.slug}`}
      className="group flex h-full flex-col rounded-2xl border border-light-gray bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-orange/40 hover:shadow-[0_12px_40px_-12px_rgba(31,46,66,0.25)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange focus-visible:ring-offset-2"
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-lg font-semibold text-navy">{service.name}</h3>
        <span className="shrink-0 rounded-md bg-navy/5 px-2 py-1 font-mono text-[0.7rem] font-medium text-navy/60">
          {service.format}
        </span>
      </div>

      <p className="mt-2 text-sm font-medium text-orange">{service.tagline}</p>

      <p className="mt-3 flex-1 text-sm leading-relaxed text-gray">
        {service.description}
      </p>

      <ul className="mt-5 flex flex-wrap gap-1.5">
        {service.items.slice(0, 4).map((item) => (
          <li
            key={item}
            className="rounded-md bg-light-gray px-2.5 py-1 text-xs font-medium text-navy/70"
          >
            {item}
          </li>
        ))}
      </ul>

      <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-navy transition-colors group-hover:text-orange">
        Découvrir
        <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
          →
        </span>
      </span>
    </Link>
  );
}
