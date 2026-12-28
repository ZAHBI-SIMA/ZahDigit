import { pricingPlans } from "@/content/offres";
import { requireAdmin } from "@/lib/auth/admin";
import { getSettings } from "@/lib/db/settings";
import { siteConfig } from "@/lib/site-config";

import { PasswordForm, SettingsForm } from "./SettingsForms";

export const metadata = { title: "Réglages" };
export const dynamic = "force-dynamic";

function planPrice(slug: string): string {
  return String(pricingPlans.find((plan) => plan.slug === slug)?.price ?? "");
}

export default async function ReglagesPage() {
  await requireAdmin();

  // Les valeurs affichées sont la surcharge en base si elle existe, sinon
  // celle du code — exactement ce que le site public utilise.
  const saved = await getSettings();

  const contactFields = [
    {
      name: "contact_phone",
      label: "Téléphone affiché",
      defaultValue: saved.contact_phone ?? siteConfig.phone,
      hint: "Tel qu'il apparaît à l'écran, espaces compris.",
      inputMode: "tel" as const,
    },
    {
      name: "contact_phone_href",
      label: "Téléphone (format appel)",
      defaultValue: saved.contact_phone_href ?? siteConfig.phoneHref,
      hint: "Format international, par exemple +2250705920996.",
      inputMode: "tel" as const,
    },
    {
      name: "contact_email",
      label: "Email de contact",
      defaultValue: saved.contact_email ?? siteConfig.email,
      inputMode: "email" as const,
    },
  ];

  const priceFields = [
    {
      name: "price_starter",
      label: "Starter",
      defaultValue: saved.price_starter ?? planPrice("starter"),
      inputMode: "numeric" as const,
    },
    {
      name: "price_growth",
      label: "Growth",
      defaultValue: saved.price_growth ?? planPrice("growth"),
      inputMode: "numeric" as const,
    },
    {
      name: "price_premium",
      label: "Premium",
      defaultValue: saved.price_premium ?? planPrice("premium"),
      inputMode: "numeric" as const,
    },
  ];

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold text-white">Réglages</h1>
      <p className="mt-1 text-sm text-white/50">
        Ces valeurs remplacent celles inscrites dans le code. Un champ laissé
        vide conserve la valeur par défaut.
      </p>

      <div className="mt-8">
        <SettingsForm contactFields={contactFields} priceFields={priceFields} />
        <PasswordForm />
      </div>
    </div>
  );
}
