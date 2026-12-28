import type { Metadata } from "next";

/**
 * Enveloppe commune au back-office, page de connexion comprise.
 *
 * Elle ne contient aucune vérification d'accès : la page de connexion en
 * dépend aussi, et une garde posée ici renverrait vers /admin/login depuis
 * /admin/login — une boucle de redirection infinie. La garde est appliquée
 * un niveau plus bas, dans le groupe (protege).
 */

export const metadata: Metadata = {
  title: { default: "Administration", template: "%s | Administration" },
  // Sans cela, Google indexerait l'écran de connexion et le ferait
  // apparaître dans les résultats de recherche pour « zahdigit ».
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="min-h-screen bg-navy text-white">{children}</div>;
}
