import { createFileRoute } from "@tanstack/react-router";
import { Clock, Mail, MapPin, MessageCircle, Phone, type LucideIcon } from "lucide-react";

import { BackendNotice } from "@/components/common/BackendNotice";
import { FormField } from "@/components/forms/AuthCard";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { storeInfo, whatsappLink } from "@/config/store";
import { useI18n } from "@/i18n";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/contact")({
  head: () => ({ meta: pageMeta("Contact — Queen Store", "Contactez l'équipe Queen Store pour toute question sur nos smartphones.") }),
  component: ContactPage,
});

function ContactPage() {
  const { t } = useI18n();
  const c = t.contact;
  const wa = whatsappLink(storeInfo.whatsappNumber);

  const rows: { icon: LucideIcon; label: string; value: string | null; href?: string | null }[] = [
    { icon: MessageCircle, label: c.whatsapp, value: storeInfo.whatsappNumber ? `+${storeInfo.whatsappNumber}` : null, href: wa },
    { icon: Phone, label: c.phone, value: storeInfo.phone, href: storeInfo.phone ? `tel:${storeInfo.phone}` : null },
    { icon: Mail, label: c.email, value: storeInfo.email, href: storeInfo.email ? `mailto:${storeInfo.email}` : null },
    { icon: MapPin, label: c.address, value: storeInfo.address },
    { icon: Clock, label: c.hours, value: storeInfo.openingHours },
  ];

  return (
    <>
      <PageHeader eyebrow={c.eyebrow} title={c.title} subtitle={c.subtitle} />
      <div className="container-page grid gap-8 py-12 md:py-16 lg:grid-cols-[1fr_1.2fr]">
        <ul className="space-y-3">
          {rows.map(({ icon: Icon, label, value, href }) => (
            <li key={label} className="flex items-center gap-4 rounded-3xl border bg-card p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">{label}</p>
                {value ? (
                  href ? (
                    <a href={href} className="font-medium hover:text-accent" dir="ltr">
                      {value}
                    </a>
                  ) : (
                    <p className="font-medium">{value}</p>
                  )
                ) : (
                  <p className="text-sm italic text-muted-foreground">{t.common.notProvided}</p>
                )}
              </div>
            </li>
          ))}
        </ul>

        <div className="rounded-[2rem] border bg-card p-6 md:p-10">
          <h2 className="mb-6 text-3xl">{c.formTitle}</h2>
          <BackendNotice message={t.backend.contact} className="mb-6" />
          <form onSubmit={(e) => e.preventDefault()}>
            <fieldset disabled className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField id="name" label={c.name} autoComplete="name" />
                <FormField id="email" label={c.email} type="email" autoComplete="email" />
              </div>
              <div>
                <Label htmlFor="message" className="mb-2 block text-sm font-medium">
                  {c.message}
                </Label>
                <Textarea id="message" />
              </div>
              <Button type="submit" size="lg" className="w-full sm:w-auto">
                {c.submit}
              </Button>
            </fieldset>
          </form>
        </div>
      </div>
    </>
  );
}
