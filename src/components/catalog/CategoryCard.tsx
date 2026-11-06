import { Link } from "@tanstack/react-router";
import { Crown, Recycle, RefreshCw, Sparkles, Wallet, type LucideIcon } from "lucide-react";

import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";
import type { CategorySlug } from "@/types/product";

const icons: Record<CategorySlug, LucideIcon> = {
  refurbished: RefreshCw,
  used: Recycle,
  "like-new": Sparkles,
  premium: Crown,
  budget: Wallet,
};

export function CategoryCard({ slug, featured = false }: { slug: CategorySlug; featured?: boolean }) {
  const { t } = useI18n();
  const Icon = icons[slug];
  const item = t.categories.items[slug];

  return (
    <Link
      to="/boutique"
      search={{ category: slug }}
      className={cn(
        "group flex h-full flex-col justify-between gap-10 rounded-3xl p-6 transition-all duration-500 hover:-translate-y-1 hover:shadow-card",
        featured ? "bg-ink-gradient text-ink-foreground" : "border bg-card",
      )}
    >
      <span
        className={cn(
          "flex h-12 w-12 items-center justify-center rounded-full transition-colors",
          featured ? "bg-accent text-accent-foreground" : "bg-secondary text-foreground group-hover:bg-accent group-hover:text-accent-foreground",
        )}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <div>
        <h3 className="text-2xl md:text-3xl">{item.name}</h3>
        <p className={cn("mt-1 text-sm", featured ? "text-ink-muted" : "text-muted-foreground")}>{item.text}</p>
      </div>
    </Link>
  );
}
