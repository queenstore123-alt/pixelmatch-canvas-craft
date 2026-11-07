import { createFileRoute, Link } from "@tanstack/react-router";
import { MapPin, Package, UserRound, UserX } from "lucide-react";

import { BackendNotice } from "@/components/common/BackendNotice";
import { EmptyState } from "@/components/common/EmptyState";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";
import { pageMeta } from "@/lib/seo";

const sectionIcons = [Package, MapPin, UserRound];

export const Route = createFileRoute("/compte")({
  head: () => ({
    meta: pageMeta("Mon compte — Queen Store", "Votre espace client Queen Store.", [{ name: "robots", content: "noindex" }]),
  }),
  component: AccountPage,
});

function AccountPage() {
  const { t } = useI18n();
  return (
    <>
      <PageHeader title={t.account.title} subtitle={t.account.subtitle} />
      <div className="container-page space-y-8 py-12 md:py-16">
        <BackendNotice message={t.backend.auth} />
        <EmptyState
          icon={UserX}
          title={t.account.signedOutTitle}
          text={t.account.signedOutText}
          action={
            <Button asChild>
              <Link to="/connexion">{t.account.login}</Link>
            </Button>
          }
        />
        <ul className="grid gap-4 md:grid-cols-3" aria-hidden="true">
          {t.account.sections.map((s, i) => {
            const Icon = sectionIcons[i % sectionIcons.length] ?? Package;
            return (
              <li key={s.title} className="rounded-3xl border bg-card/60 p-6 opacity-70">
                <Icon className="mb-4 h-5 w-5 text-accent" />
                <h2 className="text-2xl">{s.title}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
