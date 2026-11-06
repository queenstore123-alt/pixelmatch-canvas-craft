import { Link } from "@tanstack/react-router";
import { ArrowRight, Percent } from "lucide-react";

import { ProductGrid } from "@/components/product/ProductGrid";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";
import type { Product } from "@/types/product";

export function OffersBanner({ products }: { products: Product[] }) {
  const { t } = useI18n();
  const o = t.home.offers;

  return (
    <section className="container-page py-14 md:py-20">
      <div className="bg-ink-gradient relative overflow-hidden rounded-[2rem] p-8 text-ink-foreground md:p-14">
        <div aria-hidden="true" className="bg-accent-gradient absolute -end-24 -top-24 h-72 w-72 rounded-full opacity-30 blur-3xl" />
        <div className="relative grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="max-w-xl">
            <p className="eyebrow mb-4 flex items-center gap-2">
              <Percent className="h-3.5 w-3.5" /> {o.eyebrow}
            </p>
            <h2 className="text-balance text-4xl leading-tight md:text-5xl">{o.title}</h2>
            {products.length === 0 && <p className="mt-4 text-ink-muted">{o.text}</p>}
          </div>
          <Button variant="accent" size="lg" asChild>
            <Link to="/boutique">
              {o.cta} <ArrowRight className="rtl:rotate-180" />
            </Link>
          </Button>
        </div>
        {products.length > 0 && (
          <div className="relative mt-10 rounded-3xl bg-background p-4 text-foreground md:p-6">
            <ProductGrid products={products.slice(0, 4)} />
          </div>
        )}
      </div>
    </section>
  );
}
