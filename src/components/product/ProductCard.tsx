import { Link } from "@tanstack/react-router";
import { Heart, Smartphone } from "lucide-react";
import { toast } from "sonner";

import { brandName } from "@/config/catalog";
import { useShopState } from "@/hooks/use-cart";
import { useI18n } from "@/i18n";
import { discountPercent } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/product";

import { ColorSwatch } from "./ColorSwatch";
import { PriceTag } from "./PriceTag";

export function ProductCard({ product, className }: { product: Product; className?: string }) {
  const { t } = useI18n();
  const { toggleWishlist, isInWishlist } = useShopState();
  const discount = discountPercent(product.price, product.oldPrice);
  const [primary, secondary] = product.images;
  const saved = isInWishlist(product.id);

  const onWishlist = () => {
    const added = toggleWishlist({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: primary?.url ?? null,
      price: product.price,
    });
    toast(added ? t.product.addedToWishlist : t.product.removedFromWishlist);
  };

  return (
    <article className={cn("group relative flex flex-col", className)}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-card shadow-soft transition-shadow duration-500 group-hover:shadow-card">
        <Link to="/produit/$slug" params={{ slug: product.slug }} aria-label={product.name} className="absolute inset-0">
          {primary ? (
            <>
              <img
                src={primary.url}
                alt={primary.alt}
                loading="lazy"
                className={cn(
                  "h-full w-full object-cover transition-all duration-700 group-hover:scale-105",
                  secondary && "group-hover:opacity-0",
                )}
              />
              {secondary && (
                <img
                  src={secondary.url}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-700 group-hover:opacity-100"
                />
              )}
            </>
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              <Smartphone className="h-10 w-10" aria-hidden="true" />
            </div>
          )}
        </Link>

        <div className="pointer-events-none absolute start-3 top-3 flex flex-col gap-1.5">
          <span className="rounded-full bg-background/90 px-2.5 py-1 text-[0.65rem] font-semibold backdrop-blur">
            {t.product.conditions[product.condition]}
          </span>
          {discount !== null && (
            <span className="w-fit rounded-full bg-accent px-2.5 py-1 text-[0.65rem] font-bold text-accent-foreground">
              -{discount}%
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onWishlist}
          aria-pressed={saved}
          aria-label={saved ? t.product.inWishlist : t.product.addToWishlist}
          className="absolute end-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-background/90 backdrop-blur transition hover:scale-110"
        >
          <Heart className={cn("h-4 w-4", saved ? "fill-accent text-accent" : "text-foreground")} />
        </button>

        {product.stock <= 0 && (
          <span className="absolute inset-x-3 bottom-3 rounded-full bg-primary/85 py-1.5 text-center text-xs font-semibold text-primary-foreground">
            {t.product.outOfStock}
          </span>
        )}
      </div>

      <div className="mt-4 space-y-1.5 px-1">
        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          {product.brandName ?? brandName(product.brandSlug)}
        </p>
        <h3 className="font-sans text-[0.95rem] font-semibold leading-snug">
          <Link to="/produit/$slug" params={{ slug: product.slug }} className="hover:text-accent">
            {product.name}
          </Link>
        </h3>
        <div className="flex items-center justify-between gap-2">
          <PriceTag price={product.price} oldPrice={product.oldPrice} />
          <div className="flex -space-x-1 rtl:space-x-reverse">
            {product.colorOptions.slice(0, 4).map((c) => (
              <ColorSwatch key={c} color={c} className="h-3.5 w-3.5 ring-2 ring-background" />
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
