import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import heroPhone from "@/assets/hero-phone.jpg";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";

export function Hero({ titleOverride, subtitleOverride, imageUrl }: { titleOverride?: string | undefined; subtitleOverride?: string | undefined; imageUrl?: string | undefined }) {
  const { t } = useI18n();
  const h = t.home.hero;

  return (
    <section className="bg-hero relative overflow-hidden">
      <div className="container-page grid items-center gap-10 py-12 md:py-20 lg:grid-cols-[1.05fr_1fr] lg:gap-6 lg:py-24">
        <div className="relative z-10 animate-fade-up">
          <p className="eyebrow mb-6">{h.eyebrow}</p>
          <h1 className="text-balance text-[2.75rem] leading-[1] sm:text-6xl lg:text-7xl xl:text-[5.5rem]">
            {titleOverride ? titleOverride : <>{h.title} <em className="text-accent">{h.titleAccent}</em></>}
          </h1>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-muted-foreground md:text-lg">{subtitleOverride ?? h.subtitle}</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button size="xl" asChild>
              <Link to="/boutique">
                {h.ctaShop} <ArrowRight className="rtl:rotate-180" />
              </Link>
            </Button>
            <Button size="xl" variant="outline" asChild>
              <Link to="/marques">{h.ctaBrands}</Link>
            </Button>
          </div>
          <ul className="mt-10 flex flex-wrap gap-2">
            {h.badges.map((b) => (
              <li key={b} className="rounded-full border border-foreground/10 bg-card/70 px-4 py-1.5 text-xs font-semibold backdrop-blur">
                {b}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative animate-fade-in">
          <div className="relative overflow-hidden rounded-[2rem] shadow-lift">
            <img
              src={imageUrl || heroPhone}
              alt="Smartphone premium Queen Store"
              width={1600}
              height={1200}
              fetchPriority="high"
              className="aspect-[4/3] w-full object-cover lg:aspect-[5/6]"
            />
          </div>
          <div className="absolute -bottom-5 start-5 hidden rounded-2xl border bg-card/90 px-5 py-4 shadow-card backdrop-blur sm:block">
            <p className="font-display text-2xl leading-none" dir="ltr">
              QUEEN <span className="text-accent">·</span> STORE
            </p>
            <p className="mt-1 text-xs text-muted-foreground">{t.brand.tagline}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
