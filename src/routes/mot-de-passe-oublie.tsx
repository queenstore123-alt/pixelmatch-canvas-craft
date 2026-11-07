import { createFileRoute, Link } from "@tanstack/react-router";

import { AuthCard, FormField } from "@/components/forms/AuthCard";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/mot-de-passe-oublie")({
  head: () => ({ meta: pageMeta("Mot de passe oublié — Queen Store", "Réinitialisez le mot de passe de votre compte Queen Store.") }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const { t } = useI18n();
  const a = t.auth;
  return (
    <AuthCard
      title={a.forgot.title}
      subtitle={a.forgot.subtitle}
      footer={
        <Link to="/connexion" className="font-semibold text-foreground underline-offset-4 hover:text-accent hover:underline">
          {a.forgot.back}
        </Link>
      }
    >
      <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
        <fieldset disabled>
          <FormField id="email" label={a.email} type="email" autoComplete="email" />
        </fieldset>
        <Button type="submit" size="lg" className="w-full" disabled>
          {a.forgot.submit}
        </Button>
      </form>
    </AuthCard>
  );
}
