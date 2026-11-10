import { createFileRoute, Link } from "@tanstack/react-router";
import { MailCheck } from "lucide-react";
import { useState, type ChangeEvent, type FormEvent } from "react";

import { EmptyState } from "@/components/common/EmptyState";
import { AuthCard, FormAlert, FormField } from "@/components/forms/AuthCard";
import { GoogleButton, OrDivider } from "@/components/forms/GoogleButton";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";
import { supabase } from "@/integrations/supabase/client";
import { authErrorMessage, isValidEmail, MIN_PASSWORD_LENGTH } from "@/lib/auth-helpers";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/inscription")({
  head: () => ({ meta: pageMeta("Créer un compte — Queen Store", "Créez votre compte Queen Store pour suivre vos commandes.") }),
  component: RegisterPage,
});

type Field = "fullName" | "email" | "phone" | "password" | "confirmPassword";

function RegisterPage() {
  const { t } = useI18n();
  const a = t.auth;
  const [values, setValues] = useState<Record<Field, string>>({ fullName: "", email: "", phone: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const set = (field: Field) => (e: ChangeEvent<HTMLInputElement>) => setValues((v) => ({ ...v, [field]: e.target.value }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const next: Partial<Record<Field, string>> = {};
    if (values.fullName.trim().length < 2) next.fullName = a.errors.nameTooShort;
    if (!isValidEmail(values.email)) next.email = a.errors.invalidEmail;
    if (values.password.length < MIN_PASSWORD_LENGTH) next.password = a.errors.passwordTooShort;
    if (values.confirmPassword !== values.password) next.confirmPassword = a.errors.passwordMismatch;
    setErrors(next);
    setFormError(null);
    if (Object.keys(next).length) return;

    setBusy(true);
    const email = values.email.trim();
    const { data, error } = await supabase.auth.signUp({
      email,
      password: values.password,
      options: {
        emailRedirectTo: window.location.origin,
        data: { full_name: values.fullName.trim(), phone: values.phone.trim() || null },
      },
    });
    setBusy(false);
    if (error) {
      setFormError(authErrorMessage(error, t));
      return;
    }
    // An existing address returns a user without identities (no new account is created).
    if (data.user && data.user.identities?.length === 0) {
      setFormError(a.errors.emailTaken);
      return;
    }
    setSentTo(email);
  };

  if (sentTo) {
    return (
      <AuthCard title={a.register.title} subtitle={a.register.subtitle}>
        <EmptyState
          icon={MailCheck}
          title={a.register.checkEmailTitle}
          text={a.register.checkEmailText(sentTo)}
          compact
          action={
            <Button asChild>
              <Link to="/connexion">{a.register.login}</Link>
            </Button>
          }
        />
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title={a.register.title}
      subtitle={a.register.subtitle}
      footer={
        <>
          {a.register.hasAccount}{" "}
          <Link to="/connexion" className="font-semibold text-foreground underline-offset-4 hover:text-accent hover:underline">
            {a.register.login}
          </Link>
        </>
      }
    >
      <GoogleButton onError={setFormError} />
      <OrDivider />
      <form className="space-y-4" onSubmit={onSubmit} noValidate>
        {formError && <FormAlert tone="error">{formError}</FormAlert>}
        <FormField id="fullName" label={a.fullName} autoComplete="name" value={values.fullName} onChange={set("fullName")} error={errors.fullName} maxLength={120} />
        <FormField id="email" label={a.email} type="email" autoComplete="email" value={values.email} onChange={set("email")} error={errors.email} maxLength={255} />
        <FormField id="phone" label={`${a.phone} (${a.optional})`} type="tel" autoComplete="tel" value={values.phone} onChange={set("phone")} maxLength={30} />
        <FormField
          id="password"
          label={a.password}
          type="password"
          autoComplete="new-password"
          value={values.password}
          onChange={set("password")}
          error={errors.password}
          hint={a.passwordHint}
        />
        <FormField
          id="confirmPassword"
          label={a.confirmPassword}
          type="password"
          autoComplete="new-password"
          value={values.confirmPassword}
          onChange={set("confirmPassword")}
          error={errors.confirmPassword}
        />
        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          {busy ? a.wait : a.register.submit}
        </Button>
      </form>
    </AuthCard>
  );
}
