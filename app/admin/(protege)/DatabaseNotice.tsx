import type { DatabaseStatus } from "@/lib/db/status";

const MESSAGES: Record<
  Exclude<DatabaseStatus, "ok">,
  { titre: string; corps: React.ReactNode }
> = {
  "cle-absente": {
    titre: "Clé d'accès manquante",
    corps: (
      <>
        La variable <Code>SUPABASE_SERVICE_ROLE_KEY</Code> est absente du
        fichier <Code>.env.local</Code>. Copiez-la depuis la console Supabase
        (Project Settings → API), puis redémarrez le serveur.
      </>
    ),
  },
  "tables-absentes": {
    titre: "Tables non créées",
    corps: (
      <>
        La connexion fonctionne, mais le schéma n&apos;a jamais été appliqué.
        Ouvrez la console Supabase → SQL Editor → New query, collez le contenu
        de <Code>scripts/supabase-schema.sql</Code> et exécutez-le. Le script
        est rejouable sans risque.
      </>
    ),
  },
  erreur: {
    titre: "Base injoignable",
    corps: (
      <>
        La base a refusé la requête. Le détail figure dans les journaux du
        serveur. Vérifiez que le projet Supabase n&apos;est pas en pause.
      </>
    ),
  },
};

function Code({ children }: { children: React.ReactNode }) {
  return <code className="text-orange">{children}</code>;
}

/**
 * Encart affiché à la place du contenu quand la base n'est pas prête.
 * Nommer la cause exacte évite de chercher du côté de la clé quand c'est
 * le schéma qui manque, et inversement.
 */
export function DatabaseNotice({ status }: { status: Exclude<DatabaseStatus, "ok"> }) {
  const { titre, corps } = MESSAGES[status];

  return (
    <div className="rounded-xl border border-orange/30 bg-orange/10 p-6">
      <h2 className="text-base font-semibold text-orange">{titre}</h2>
      <p className="mt-2 text-sm leading-relaxed text-white/70">{corps}</p>
    </div>
  );
}
