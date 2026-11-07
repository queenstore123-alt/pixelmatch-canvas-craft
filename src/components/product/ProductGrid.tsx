import { cn } from "@/lib/utils";
import type { Product } from "@/types/product";

import { ProductCard } from "./ProductCard";

export function ProductGrid({ products, className }: { products: Product[]; className?: string }) {
  return (
    <div className={cn("grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 xl:grid-cols-4", className)}>
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}

/** Ghost cards that hint at the layout while no product is published yet. */
export function ProductGhostRow({ count = 4 }: { count?: number }) {
  return (
    <div aria-hidden="true" className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={cn("space-y-3", i >= 2 && "hidden md:block")}>
          <div className="aspect-[4/3] rounded-3xl border border-dashed border-foreground/10 bg-card/40" />
          <div className="h-2.5 w-1/3 rounded-full bg-foreground/5" />
          <div className="h-3 w-2/3 rounded-full bg-foreground/5" />
        </div>
      ))}
    </div>
  );
}
