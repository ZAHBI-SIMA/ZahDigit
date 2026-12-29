import { cn } from "@/lib/utils";

/**
 * Gouttière latérale commune à tout le site.
 *
 * Un seul composant la porte : l'en-tête, le pied de page, chaque
 * Section et le hero passent par ici. Changer la respiration du site
 * se fait donc en un endroit, et aucune page ne peut dériver.
 *
 * Les valeurs ne comptent qu'en dessous de la largeur maximale. Au-delà
 * de 1280 px de contenu, `mx-auto` centre le bloc et les marges
 * automatiques dépassent largement la gouttière. Le réglage se joue
 * donc entre 1024 et 1400 px — précisément la taille d'un écran
 * d'ordinateur portable, où le contenu touchait presque les bords avec
 * les 32 px précédents.
 */
export function Container({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12 xl:px-16",
        className,
      )}
    >
      {children}
    </div>
  );
}
