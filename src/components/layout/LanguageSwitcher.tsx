import { Globe } from "lucide-react";

import { LOCALES, useI18n, type Locale } from "@/i18n";
import { cn } from "@/lib/utils";

const labels: Record<Locale, { short: string; full: string }> = {
  fr: { short: "FR", full: "Français" },
  ar: { short: "ع", full: "العربية" },
};

export function LanguageSwitcher({ className, variant = "compact" }: { className?: string; variant?: "compact" | "full" }) {
  const { locale, setLocale, t } = useI18n();

  return (
    <div
      role="group"
      aria-label={t.nav.language}
      className={cn("inline-flex items-center gap-0.5 rounded-full border border-foreground/10 bg-card/60 p-0.5", className)}
    >
      {variant === "full" && <Globe className="mx-1.5 h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />}
      {LOCALES.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLocale(l)}
          aria-pressed={locale === l}
          lang={l}
          className={cn(
            "rounded-full px-2.5 py-1 text-xs font-semibold transition-colors",
            locale === l ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {variant === "full" ? labels[l].full : labels[l].short}
        </button>
      ))}
    </div>
  );
}
