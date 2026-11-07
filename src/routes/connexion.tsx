import { createFileRoute, Link } from "@tanstack/react-router";

import { AuthCard, FormField } from "@/components/forms/AuthCard";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/connexion")({
  head: () => ({ meta: pageMeta("Connexion — Queen Store", "Connectez-vous à votre compte Queen Store.") }),
  component: LoginPage,
});

function LoginPage() {
  const { t } = useI18n();
  const a = t.auth;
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
      <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
        <fieldset disabled className="space-y-4">
          <FormField id="email" label={a.email} type="email" autoComplete="email" />
          <FormField id="password" label={a.password} type="password" autoComplete="current-password" />
        </fieldset>
        <div className="flex justify-end">
          <Link to="/mot-de-passe-oublie" className="text-sm text-muted-foreground hover:text-accent">
            {a.login.forgot}
          </Link>
        </div>
        <Button type="submit" size="lg" className="w-full" disabled>
          {a.login.submit}
        </Button>
      </form>
    </AuthCard>
  );
}
