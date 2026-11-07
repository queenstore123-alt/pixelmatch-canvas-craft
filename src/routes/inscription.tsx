import { createFileRoute, Link } from "@tanstack/react-router";

import { AuthCard, FormField } from "@/components/forms/AuthCard";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/inscription")({
  head: () => ({ meta: pageMeta("Créer un compte — Queen Store", "Créez votre compte Queen Store pour suivre vos commandes.") }),
  component: RegisterPage,
});

function RegisterPage() {
  const { t } = useI18n();
  const a = t.auth;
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
      <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
        <fieldset disabled className="space-y-4">
          <FormField id="fullName" label={a.fullName} autoComplete="name" />
          <FormField id="email" label={a.email} type="email" autoComplete="email" />
          <FormField id="phone" label={a.phone} type="tel" autoComplete="tel" />
          <FormField id="password" label={a.password} type="password" autoComplete="new-password" />
          <FormField id="confirmPassword" label={a.confirmPassword} type="password" autoComplete="new-password" />
        </fieldset>
        <Button type="submit" size="lg" className="w-full" disabled>
          {a.register.submit}
        </Button>
      </form>
    </AuthCard>
  );
}
