/**
 * Insère un bloc de données structurées.
 *
 * `dangerouslySetInnerHTML` est nécessaire : React échapperait les
 * guillemets du JSON et produirait un balisage illisible par les
 * moteurs. Le contenu vient de nos propres modules, jamais d'une
 * saisie, et `<` est neutralisé pour écarter toute sortie de script.
 */
export function JsonLd({ data }: { data: object | null }) {
  if (!data) return null;
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
