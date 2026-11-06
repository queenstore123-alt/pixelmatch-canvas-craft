import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import { useI18n } from "@/i18n";
import type { Brand } from "@/types/product";

export function BrandTile({ brand }: { brand: Brand }) {
  const { t } = useI18n();
  return (
    <Link
      to="/boutique"
      search={{ brand: brand.slug }}
      className="group relative flex aspect-[3/2] flex-col justify-between overflow-hidden rounded-3xl border bg-card p-5 transition-all duration-500 hover:-translate-y-1 hover:border-foreground/30 hover:shadow-card"
    >
      <ArrowUpRight className="h-4 w-4 self-end text-muted-foreground transition-all group-hover:text-accent rtl:-scale-x-100" />
      <div>
        <p className="font-display text-2xl md:text-3xl" dir="ltr">
          {brand.name}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">{t.brandsPage.explore}</p>
      </div>
    </Link>
  );
}
