import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone, type LucideIcon } from "lucide-react";
import { useState, type FormEvent } from "react";

import { EmptyState } from "@/components/common/EmptyState";
import { FormAlert, FormField } from "@/components/forms/AuthCard";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { whatsappLink } from "@/config/store";
import { useAuth } from "@/hooks/use-auth";
import { useStoreInfo } from "@/hooks/use-store-info";
import { useI18n } from "@/i18n";
import { isValidEmail } from "@/lib/auth-helpers";
import { pageMeta } from "@/lib/seo";
import { submitContactMessage } from "@/services/catalog.functions";

export const Route = createFileRoute("/contact")({
  head: () => ({ meta: pageMeta("Contact — Queen Store", "Contactez l'équipe Queen Store pour toute question sur nos smartphones.") }),
  component: ContactPage,
});

function ContactPage() {
  const { t } = useI18n();
  const c = t.contact;
  const storeInfo = useStoreInfo();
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
          <ContactForm />
        </div>
      </div>
    </>
  );
}

type Field = "name" | "email" | "phone" | "message";

function ContactForm() {
  const { t } = useI18n();
  const c = t.contact;
  const { user } = useAuth();
  const submit = useServerFn(submitContactMessage);
  const empty = { name: "", email: user?.email ?? "", phone: "", message: "" };
  const [values, setValues] = useState<Record<Field, string>>(empty);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const next: Partial<Record<Field, string>> = {};
    if (values.name.trim().length < 2) next.name = t.auth.errors.nameTooShort;
    if (!isValidEmail(values.email)) next.email = t.auth.errors.invalidEmail;
    if (values.message.trim().length < 10) next.message = c.errors.invalid;
    setErrors(next);
    setFormError(null);
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      const res = await submit({ data: values });
      if (res.ok) {
        setSent(true);
        setValues(empty);
      } else {
        setFormError(res.error === "rate_limited" ? c.errors.rateLimited : res.error === "invalid" ? c.errors.invalid : c.errors.generic);
      }
    } catch {
      setFormError(c.errors.invalid);
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <EmptyState
        icon={CheckCircle2}
        title={c.sentTitle}
        text={c.sentText}
        compact
        action={
          <Button variant="outline" onClick={() => setSent(false)}>
            {c.sendAnother}
          </Button>
        }
      />
    );
  }

  return (
    <form className="space-y-4" onSubmit={onSubmit} noValidate>
      {formError && <FormAlert tone="error">{formError}</FormAlert>}
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="name" label={c.name} autoComplete="name" value={values.name} onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))} error={errors.name} maxLength={120} />
        <FormField id="email" label={c.email} type="email" autoComplete="email" value={values.email} onChange={(e) => setValues((v) => ({ ...v, email: e.target.value }))} error={errors.email} maxLength={255} />
      </div>
      <FormField id="phone" label={`${c.phone} (${t.auth.optional})`} type="tel" autoComplete="tel" value={values.phone} onChange={(e) => setValues((v) => ({ ...v, phone: e.target.value }))} maxLength={30} />
      <div>
        <Label htmlFor="message" className="mb-2 block text-sm font-medium">
          {c.message}
        </Label>
        <Textarea
          id="message"
          rows={6}
          maxLength={4000}
          value={values.message}
          onChange={(e) => setValues((v) => ({ ...v, message: e.target.value }))}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? "message-error" : undefined}
        />
        {errors.message && (
          <p id="message-error" className="mt-1.5 text-xs font-medium text-destructive">
            {errors.message}
          </p>
        )}
      </div>
      <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={busy}>
        {busy ? c.sending : c.submit}
      </Button>
    </form>
  );
}
