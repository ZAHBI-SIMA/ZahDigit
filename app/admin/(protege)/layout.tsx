import Link from "next/link";

import { requireAdmin } from "@/lib/auth/admin";
import { logout } from "../login/actions";

/**
 * Mise en page des pages protégées du back-office.
 *
 * `requireAdmin()` s'exécute ici, dans du code serveur : c'est la barrière
 * réelle. proxy.ts ne fait qu'éviter un aller-retour quand le cookie est
 * absent, et ne vérifie aucune signature.
 *
 * Un layout ne se réexécute pas à chaque navigation côté client, donc
 * chaque page et chaque action appellent aussi `requireAdmin()` pour leur
 * propre compte.
 */

const navigation = [
  { href: "/admin", label: "Demandes" },
  { href: "/admin/realisations", label: "Réalisations" },
  { href: "/admin/blog", label: "Blog" },
  { href: "/admin/commentaires", label: "Commentaires" },
  { href: "/admin/reglages", label: "Réglages" },
];

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdmin();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-white/10 bg-navy/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-3 px-5 py-4 sm:px-8 lg:px-12">
          <Link href="/admin" className="font-bold tracking-tight text-white">
            Zah<span className="text-orange">Digit</span>
            <span className="ml-2 text-xs font-medium uppercase tracking-wider text-white/40">
              Admin
            </span>
          </Link>

          <nav className="flex gap-6 text-sm">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-white/60 transition hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-4">
            <span className="hidden text-xs text-white/40 sm:inline">
              {session.email}
            </span>
            <form action={logout}>
              <button
                type="submit"
                className="rounded-full border border-white/20 px-4 py-1.5 text-xs font-medium text-white/70 transition hover:border-orange hover:text-orange"
              >
                Déconnexion
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 sm:px-8 lg:px-12">
        {children}
      </main>
    </div>
  );
}
