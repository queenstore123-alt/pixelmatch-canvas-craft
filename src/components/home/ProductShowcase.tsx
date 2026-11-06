import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { SectionHeading } from "@/components/common/SectionHeading";
import { ProductGhostRow, ProductGrid } from "@/components/product/ProductGrid";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";
import type { Product } from "@/types/product";

/** Home product section; renders products or an honest empty state. */
export function ProductShowcase({
  eyebrow,
  title,
  products,
  limit = 8,
}: {
  eyebrow: string;
  title: string;
  products: Product[];
  limit?: number;
}) {
  const { t } = useI18n();
  return (
    <section className="container-page py-14 md:py-20">
      <SectionHeading
        eyebrow={eyebrow}
        title={title}
        action={
          <Button variant="link" asChild className="h-auto px-0">
            <Link to="/boutique">
              {t.common.seeAll} <ArrowRight className="rtl:rotate-180" />
            </Link>
          </Button>
        }
      />
      {products.length > 0 ? (
        <ProductGrid products={products.slice(0, limit)} />
      ) : (
        <div className="relative">
          <ProductGhostRow />
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <p className="rounded-full border bg-background/95 px-5 py-2.5 text-center text-sm text-muted-foreground shadow-soft backdrop-blur">
              {t.empty.sectionText}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
