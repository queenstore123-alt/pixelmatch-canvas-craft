import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";

import { AuthCard, FormAlert, FormField } from "@/components/forms/AuthCard";
import { GoogleButton, OrDivider } from "@/components/forms/GoogleButton";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useI18n } from "@/i18n";
import { supabase } from "@/integrations/supabase/client";
import { authErrorMessage, isValidEmail, safeRedirect } from "@/lib/auth-helpers";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/connexion")({
  validateSearch: (search: Record<string, unknown>): { redirect?: string } =>
    typeof search["redirect"] === "string" ? { redirect: search["redirect"] } : {},
  head: () => ({ meta: pageMeta("Connexion — Queen Store", "Connectez-vous à votre compte Queen Store.") }),
  component: LoginPage,
});

function LoginPage() {
  const { t } = useI18n();
  const a = t.auth;
  const navigate = useNavigate();
  const { redirect } = Route.useSearch();
  const { user, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const destination = safeRedirect(redirect);

  useEffect(() => {
    if (!loading && user) void navigate({ to: destination, replace: true });
  }, [loading, user, destination, navigate]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!isValidEmail(email)) next.email = a.errors.invalidEmail;
    if (!password) next.password = a.errors.required;
    setErrors(next);
    setFormError(null);
    if (Object.keys(next).length) return;

    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) {
      setFormError(authErrorMessage(error, t));
      return;
    }
    await navigate({ to: destination, replace: true });
  };

  return (
    <AuthCard
      title={a.login.title}
      subtitle={a.login.subtitle}
      footer={
        <>
          {a.login.noAccount}{" "}
          <Link to="/inscription" className="font-semibold text-foreground underline-offset-4 hover:text-accent hover:underline">
            {a.login.register}
          </Link>
        </>
      }
    >
      <GoogleButton onError={setFormError} />
      <OrDivider />
      <form className="space-y-4" onSubmit={onSubmit} noValidate>
        {formError && <FormAlert tone="error">{formError}</FormAlert>}
        <FormField
          id="email"
          label={a.email}
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />
        <FormField
          id="password"
          label={a.password}
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />
        <div className="flex justify-end">
          <Link to="/mot-de-passe-oublie" className="text-sm text-muted-foreground hover:text-accent">
            {a.login.forgot}
          </Link>
        </div>
        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          {busy ? a.wait : a.login.submit}
        </Button>
      </form>
    </AuthCard>
  );
}
