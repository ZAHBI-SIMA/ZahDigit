import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { Logo } from "@/components/layout/Logo";
import { mainNav, footerLegalNav } from "@/lib/navigation";
import { siteConfig } from "@/lib/site-config";
import { services } from "@/content/services";
import { MailIcon, MapPinIcon, PhoneIcon } from "@/components/ui/icons";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-navy text-white/80">
      <Container className="grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">
            Agence de production de publicités et de contenus UGC à
            Abidjan. Des vidéos pensées pour vendre, livrées prêtes à
            diffuser.
          </p>
          <div className="mt-4 flex flex-col gap-2.5 text-sm font-medium text-white">
            <a
              href={`mailto:${siteConfig.email}`}
              className="group inline-flex items-center gap-2.5 hover:text-orange"
            >
              <MailIcon className="h-4 w-4 shrink-0 text-orange" />
              {siteConfig.email}
            </a>
            <a
              href={`tel:${siteConfig.phoneHref}`}
              className="group inline-flex items-center gap-2.5 hover:text-orange"
            >
              <PhoneIcon className="h-4 w-4 shrink-0 text-orange" />
              {siteConfig.phone}
            </a>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-white">
            Navigation
          </h3>
          <ul className="mt-4 space-y-3 text-sm">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-orange">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-white">
            Services
          </h3>
          <ul className="mt-4 space-y-3 text-sm">
            {services.map((service) => (
              <li key={service.slug}>
                <Link
                  href={`/services/${service.slug}`}
                  className="hover:text-orange"
                >
                  {service.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-white">
            Légal
          </h3>
          <ul className="mt-4 space-y-3 text-sm">
            {footerLegalNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-orange">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>

      <div className="border-t border-white/10 py-6">
        <Container className="flex flex-col items-center justify-between gap-2 text-xs text-white/50 sm:flex-row">
          <p>© {year} ZahDigit. Tous droits réservés.</p>
          <p className="inline-flex items-center gap-1.5">
            <MapPinIcon className="h-3.5 w-3.5 shrink-0 text-orange" />
            Abidjan, Côte d&apos;Ivoire
          </p>
        </Container>
      </div>
    </footer>
  );
}
