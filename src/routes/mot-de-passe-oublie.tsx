import { createFileRoute, Link } from "@tanstack/react-router";
import { MailCheck } from "lucide-react";
import { useState, type FormEvent } from "react";

import { EmptyState } from "@/components/common/EmptyState";
import { AuthCard, FormAlert, FormField } from "@/components/forms/AuthCard";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";
import { supabase } from "@/integrations/supabase/client";
import { authErrorMessage, isValidEmail } from "@/lib/auth-helpers";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/mot-de-passe-oublie")({
  head: () => ({ meta: pageMeta("Mot de passe oublié — Queen Store", "Réinitialisez le mot de passe de votre compte Queen Store.") }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const { t } = useI18n();
  const a = t.auth;
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!isValidEmail(email)) {
      setError(a.errors.invalidEmail);
      return;
    }
    setError(null);
    setBusy(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reinitialiser-mot-de-passe`,
    });
    setBusy(false);
    if (resetError) {
      setFormError(authErrorMessage(resetError, t));
      return;
    }
    setSent(true);
  };

  const back = (
    <Link to="/connexion" className="font-semibold text-foreground underline-offset-4 hover:text-accent hover:underline">
      {a.forgot.back}
    </Link>
  );

  if (sent) {
    return (
      <AuthCard title={a.forgot.title} subtitle={a.forgot.subtitle} footer={back}>
        <EmptyState icon={MailCheck} title={a.forgot.sentTitle} text={a.forgot.sentText} compact />
      </AuthCard>
    );
  }

  return (
    <AuthCard title={a.forgot.title} subtitle={a.forgot.subtitle} footer={back}>
      <form className="space-y-4" onSubmit={onSubmit} noValidate>
        {formError && <FormAlert tone="error">{formError}</FormAlert>}
        <FormField id="email" label={a.email} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={error} />
        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          {busy ? a.wait : a.forgot.submit}
        </Button>
      </form>
    </AuthCard>
  );
}
