import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import aboutPhones from "@/assets/about-phones.jpg";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/a-propos")({
  head: () => ({
    meta: pageMeta("À propos — Queen Store", "Queen Store, boutique tunisienne de smartphones reconditionnés et d'occasion sélectionnés avec soin."),
  }),
  component: AboutPage,
});

function AboutPage() {
  const { t } = useI18n();
  const a = t.about;
  return (
    <>
      <PageHeader eyebrow={a.eyebrow} title={a.title} subtitle={a.subtitle} />
      <div className="container-page py-12 md:py-20">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
          <img src={aboutPhones} alt="" loading="lazy" width={1200} height={1200} className="aspect-square w-full rounded-[2rem] object-cover shadow-card" />
          <div className="space-y-6">
            {a.paragraphs.map((p) => (
              <p key={p} className="text-lg leading-relaxed md:text-xl">
                {p}
              </p>
            ))}
            <Button size="lg" asChild>
              <Link to="/boutique">
                {a.cta} <ArrowRight className="rtl:rotate-180" />
              </Link>
            </Button>
          </div>
        </div>

        <ul className="mt-16 grid gap-4 md:mt-24 md:grid-cols-3">
          {a.values.map((v, i) => (
            <li key={v.title} className="rounded-3xl border bg-card p-8">
              <span className="font-display text-5xl text-accent">0{i + 1}</span>
              <h2 className="mt-4 text-3xl">{v.title}</h2>
              <p className="mt-2 text-muted-foreground">{v.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
