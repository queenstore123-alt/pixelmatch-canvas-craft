import { Link } from "@tanstack/react-router";
import { BadgeCheck, Eye, Headphones, MessageCircle, Package, Quote, Receipt, ShoppingBag, Truck } from "lucide-react";

import aboutPhones from "@/assets/about-phones.jpg";
import { BackendNotice } from "@/components/common/BackendNotice";
import { EmptyState } from "@/components/common/EmptyState";
import { SectionHeading } from "@/components/common/SectionHeading";
import { Button } from "@/components/ui/button";
import { whatsappLink } from "@/config/store";
import { useStoreInfo } from "@/hooks/use-store-info";
import { useI18n } from "@/i18n";

const whyIcons = [BadgeCheck, Eye, Headphones, Receipt];
const stepIcons = [ShoppingBag, Package, Truck];

export function WhyChooseUs() {
  const { t } = useI18n();
  const w = t.home.why;
  return (
    <section className="container-page py-14 md:py-20">
      <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
        <div className="relative order-2 lg:order-1">
          <img
            src={aboutPhones}
            alt=""
            loading="lazy"
            width={1200}
            height={1200}
            className="aspect-square w-full rounded-[2rem] object-cover shadow-card"
          />
        </div>
        <div className="order-1 lg:order-2">
          <SectionHeading eyebrow={w.eyebrow} title={w.title} />
          <ul className="grid gap-6 sm:grid-cols-2">
            {w.items.map((item, i) => {
              const Icon = whyIcons[i % whyIcons.length] ?? BadgeCheck;
              return (
                <li key={item.title} className="space-y-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent-soft text-accent">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-sans text-base font-bold">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{item.text}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function DeliveryInfo() {
  const { t } = useI18n();
  const d = t.home.delivery;
  return (
    <section className="border-y bg-secondary/60">
      <div className="container-page py-14 md:py-20">
        <SectionHeading eyebrow={d.eyebrow} title={d.title} align="center" />
        <ol className="grid gap-4 md:grid-cols-3">
          {d.steps.map((s, i) => {
            const Icon = stepIcons[i % stepIcons.length] ?? Package;
            return (
              <li key={s.title} className="relative rounded-3xl border bg-card p-7">
                <span className="absolute end-6 top-6 font-display text-5xl text-foreground/10">0{i + 1}</span>
                <Icon className="mb-6 h-6 w-6 text-accent" aria-hidden="true" />
                <h3 className="text-2xl">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.text}</p>
              </li>
            );
          })}
        </ol>
        <div className="mt-8 flex flex-col items-center gap-4 text-center">
          <p className="text-sm text-muted-foreground">{d.note}</p>
          <Button variant="outline" asChild>
            <Link to="/livraison">{d.cta}</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

export function Testimonials() {
  const { t } = useI18n();
  const ts = t.home.testimonials;
  return (
    <section className="container-page py-14 md:py-20">
      <SectionHeading eyebrow={ts.eyebrow} title={ts.title} />
      <EmptyState icon={Quote} title={ts.emptyTitle} text={ts.emptyText} compact />
    </section>
  );
}

export function WhatsAppSection() {
  const { t } = useI18n();
  const w = t.home.whatsapp;
  const storeInfo = useStoreInfo();
  const link = whatsappLink(storeInfo.whatsappNumber);
  return (
    <section className="container-page py-6">
      <div className="flex flex-col gap-6 rounded-[2rem] border bg-card p-8 md:flex-row md:items-center md:justify-between md:p-12">
        <div className="flex items-start gap-5">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-success text-primary-foreground">
            <MessageCircle className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <p className="eyebrow mb-2">{w.eyebrow}</p>
            <h2 className="text-3xl md:text-4xl">{w.title}</h2>
            <p className="mt-2 max-w-lg text-sm text-muted-foreground">{w.text}</p>
          </div>
        </div>
        <div className="flex flex-col items-stretch gap-2 md:items-end">
          {link ? (
            <Button size="lg" asChild>
              <a href={link} target="_blank" rel="noopener noreferrer">
                <MessageCircle /> {w.cta}
              </a>
            </Button>
          ) : (
            <>
              <Button size="lg" disabled>
                <MessageCircle /> {w.cta}
              </Button>
              <p className="max-w-xs text-xs text-muted-foreground md:text-end">{t.backend.whatsapp}</p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

export function Newsletter() {
  const { t } = useI18n();
  const n = t.home.newsletter;
  return (
    <section className="container-page py-14 md:py-20">
      <div className="mx-auto max-w-2xl text-center">
        <p className="eyebrow mb-3">{n.eyebrow}</p>
        <h2 className="text-4xl md:text-5xl">{n.title}</h2>
        <p className="mt-3 text-muted-foreground">{n.text}</p>
        <form className="mt-8 flex flex-col gap-2 sm:flex-row" onSubmit={(e) => e.preventDefault()}>
          <input
            type="email"
            disabled
            placeholder={n.placeholder}
            aria-label={n.placeholder}
            className="h-12 flex-1 rounded-full border border-foreground/15 bg-card px-5 text-sm outline-none disabled:opacity-60"
          />
          <Button size="lg" type="submit" disabled>
            {n.cta}
          </Button>
        </form>
        <BackendNotice message={t.backend.newsletter} className="mx-auto mt-4 max-w-md text-start" />
      </div>
    </section>
  );
}
