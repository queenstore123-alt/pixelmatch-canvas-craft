import { Link } from "@tanstack/react-router";

import { useStoreInfo } from "@/hooks/use-store-info";
import { useI18n } from "@/i18n";

import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";

export function SiteFooter() {
  const { t } = useI18n();
  const year = new Date().getFullYear();

  const shopLinks = [
    { to: "/boutique" as const, label: t.nav.shop },
    { to: "/marques" as const, label: t.nav.brands },
    { to: "/categories" as const, label: t.nav.categories },
    { to: "/favoris" as const, label: t.nav.wishlist },
    { to: "/panier" as const, label: t.nav.cart },
  ];
  const helpLinks = [
    { to: "/a-propos" as const, label: t.nav.about },
    { to: "/livraison" as const, label: t.legal.delivery.title },
    { to: "/conditions" as const, label: t.legal.terms.title },
    { to: "/confidentialite" as const, label: t.legal.privacy.title },
  ];

  const storeInfo = useStoreInfo();
  const contactRows = [
    { label: t.contact.phone, value: storeInfo.phone },
    { label: t.contact.email, value: storeInfo.email },
    { label: t.contact.address, value: storeInfo.address },
    { label: t.contact.hours, value: storeInfo.openingHours },
  ];

  return (
    <footer className="mt-24 bg-ink-gradient text-ink-foreground">
      <div className="container-page grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div className="space-y-5">
          <Logo inverse />
          <p className="max-w-xs text-sm leading-relaxed text-ink-muted">{t.footer.about}</p>
          <LanguageSwitcher variant="full" className="border-ink-foreground/15 bg-ink-foreground/5 [&_button[aria-pressed=false]]:text-ink-muted" />
        </div>

        <FooterColumn title={t.footer.shop} links={shopLinks} />
        <FooterColumn title={t.footer.help} links={helpLinks} />

        <div>
          <h3 className="mb-5 font-sans text-xs font-bold uppercase tracking-[0.2em] text-ink-muted">{t.footer.contact}</h3>
          <ul className="space-y-3 text-sm">
            {contactRows.map((row) => (
              <li key={row.label} className="flex flex-col">
                <span className="text-xs text-ink-muted">{row.label}</span>
                <span className={row.value ? "" : "text-ink-muted/70 italic"}>{row.value ?? t.common.notProvided}</span>
              </li>
            ))}
            <li>
              <Link to="/contact" className="text-accent underline-offset-4 hover:underline">
                {t.nav.contact} →
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-ink-foreground/10">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-6 text-xs text-ink-muted sm:flex-row">
          <p>
            © {year} Queen Store. {t.footer.rights}
          </p>
          <p>{t.brand.tagline}</p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: { to: string; label: string }[] }) {
  return (
    <div>
      <h3 className="mb-5 font-sans text-xs font-bold uppercase tracking-[0.2em] text-ink-muted">{title}</h3>
      <ul className="space-y-3 text-sm">
        {links.map((l) => (
          <li key={l.to}>
            <Link to={l.to} className="text-ink-foreground/85 transition-colors hover:text-accent">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
