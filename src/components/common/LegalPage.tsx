import { FileText } from "lucide-react";

import { PageHeader } from "@/components/layout/PageHeader";
import { useI18n } from "@/i18n";

import { BackendNotice } from "./BackendNotice";

/** Policy page shell: shows an honest "in preparation" notice until official text is provided. */
export function LegalPage({ doc }: { doc: "privacy" | "terms" | "delivery" }) {
  const { t } = useI18n();
  const content = t.legal[doc];
  return (
    <>
      <PageHeader title={content.title} subtitle={content.subtitle} />
      <div className="container-page py-12 md:py-16">
        <div className="mx-auto max-w-3xl space-y-8">
          <BackendNotice message={t.legal.pendingText} />
          <div className="rounded-3xl border bg-card p-6 md:p-10">
            <h2 className="mb-6 text-2xl md:text-3xl">{t.legal.topicsTitle}</h2>
            <ol className="grid gap-3 sm:grid-cols-2">
              {content.topics.map((topic, i) => (
                <li key={topic} className="flex items-center gap-3 rounded-2xl bg-secondary/60 px-4 py-3 text-sm font-medium">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-background text-xs font-bold text-accent">
                    {i + 1}
                  </span>
                  {topic}
                </li>
              ))}
            </ol>
            <p className="mt-8 flex items-center gap-2 text-sm text-muted-foreground">
              <FileText className="h-4 w-4" aria-hidden="true" /> {t.legal.pendingTitle}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
