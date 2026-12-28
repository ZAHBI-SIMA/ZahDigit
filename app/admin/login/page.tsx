import { redirect } from "next/navigation";

import { isAdminConfigured } from "@/lib/auth/admin";
import { readSession } from "@/lib/auth/session";

import { LoginForm } from "./LoginForm";

export const metadata = { title: "Connexion" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ suivant?: string }>;
}) {
  // Déjà connecté : inutile de redemander les identifiants.
  if (await readSession()) redirect("/admin");

  const { suivant } = await searchParams;
  const configured = isAdminConfigured();

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm">
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange">
            ZahDigit
          </p>
          <h1 className="mt-3 text-2xl font-bold text-white">
            Espace administration
          </h1>
          <p className="mt-2 text-sm text-white/50">
            Accès réservé à l&apos;équipe.
          </p>
        </div>

        {configured ? (
          <LoginForm suivant={suivant ?? "/admin"} />
        ) : (
          <p
            role="alert"
            className="rounded-lg border border-orange/30 bg-orange/10 px-4 py-3 text-sm text-orange"
          >
            Configuration incomplète : renseignez ADMIN_EMAIL,
            ADMIN_PASSWORD_HASH et ADMIN_SESSION_SECRET dans .env.local, puis
            redémarrez le serveur.
          </p>
        )}
      </div>
    </div>
  );
}
