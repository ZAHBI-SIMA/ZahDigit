import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { JsonLd } from "@/components/seo/JsonLd";
import { WebMcpTools } from "@/components/agent/WebMcpTools";
import { organisationJsonLd, siteJsonLd } from "@/lib/seo/json-ld";

/**
 * Mise en page du site public.
 *
 * Elle vit dans un groupe de routes `(site)` : les parenthèses font que le
 * dossier n'apparaît pas dans les URL — /contact reste /contact — mais
 * permettent au back-office /admin d'avoir sa propre mise en page, sans
 * l'en-tête ni le pied de page commerciaux.
 */

/**
 * Profils externes de l'agence, pour `sameAs`.
 *
 * Laisser ce tableau vide tant que les comptes ne sont pas confirmés :
 * un lien vers un profil inexistant dessert la vérification d'identité
 * qu'il est censé permettre.
 */
const profilsExternes: string[] = [];

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <JsonLd data={organisationJsonLd(profilsExternes)} />
      <JsonLd data={siteJsonLd()} />
      <WebMcpTools />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
