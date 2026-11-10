import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { KeyRound, Loader2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { EmptyState } from "@/components/common/EmptyState";
import { AuthCard, FormAlert, FormField } from "@/components/forms/AuthCard";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";
import { supabase } from "@/integrations/supabase/client";
import { authErrorMessage, MIN_PASSWORD_LENGTH } from "@/lib/auth-helpers";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/reinitialiser-mot-de-passe")({
  head: () => ({
    meta: pageMeta("Nouveau mot de passe — Queen Store", "Choisissez un nouveau mot de passe pour votre compte Queen Store.", [
      { name: "robots", content: "noindex" },
    ]),
  }),
  component: ResetPasswordPage,
});

type LinkState = "checking" | "ready" | "invalid";

function ResetPasswordPage() {
  const { t } = useI18n();
  const r = t.auth.reset;
  const navigate = useNavigate();
  const [state, setState] = useState<LinkState>("checking");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{ password?: string; confirm?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const isRecoveryLink = window.location.hash.includes("type=recovery") || window.location.search.includes("code=");
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || (session && isRecoveryLink)) setState("ready");
    });
    const timer = window.setTimeout(async () => {
      const { data: s } = await supabase.auth.getSession();
      setState((current) => (current === "ready" ? current : s.session && isRecoveryLink ? "ready" : "invalid"));
    }, 1500);
    return () => {
      data.subscription.unsubscribe();
      window.clearTimeout(timer);
    };
  }, []);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (password.length < MIN_PASSWORD_LENGTH) next.password = t.auth.errors.passwordTooShort;
    if (confirm !== password) next.confirm = t.auth.errors.passwordMismatch;
    setErrors(next);
    setFormError(null);
    if (Object.keys(next).length) return;
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      setFormError(authErrorMessage(error, t));
      return;
    }
    toast.success(r.success);
    await navigate({ to: "/compte", replace: true });
  };

  if (state === "checking") {
    return (
      <AuthCard title={r.title} subtitle={r.subtitle}>
        <p className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> {r.checking}
        </p>
      </AuthCard>
    );
  }

  if (state === "invalid") {
    return (
      <AuthCard title={r.title} subtitle={r.subtitle}>
        <EmptyState
          icon={KeyRound}
          title={r.invalidTitle}
          text={r.invalidText}
          compact
          action={
            <Button asChild>
              <Link to="/mot-de-passe-oublie">{r.requestNew}</Link>
            </Button>
          }
        />
      </AuthCard>
    );
  }

  return (
    <AuthCard title={r.title} subtitle={r.subtitle}>
      <form className="space-y-4" onSubmit={onSubmit} noValidate>
        {formError && <FormAlert tone="error">{formError}</FormAlert>}
        <FormField
          id="password"
          label={t.account.newPassword}
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          hint={t.auth.passwordHint}
        />
        <FormField
          id="confirmPassword"
          label={t.auth.confirmPassword}
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          error={errors.confirm}
        />
        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          {busy ? t.auth.wait : r.submit}
        </Button>
      </form>
    </AuthCard>
  );
}
