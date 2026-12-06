import { Heart, MessageCircle, ShieldCheck, ShoppingBag, Star } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { EmptyState } from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";
import { brandName } from "@/config/catalog";
import { whatsappLink } from "@/config/store";
import { useStoreInfo } from "@/hooks/use-store-info";
import { useShopState } from "@/hooks/use-cart";
import { useFormatters } from "@/hooks/use-price";
import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";
import type { ColorKey, Product, Review } from "@/types/product";

import { ColorSwatch } from "./ColorSwatch";
import { PriceTag } from "./PriceTag";
import { ProductGallery } from "./ProductGallery";
import { QuantitySelector } from "./QuantitySelector";
import { ReviewForm } from "./ReviewForm";

export function ProductDetails({ product, reviews }: { product: Product; reviews: Review[] }) {
  const { t, locale } = useI18n();
  const description = (locale === "ar" ? product.descriptionAr : null) || product.description;
  const { storage: fmtStorage, price: fmtPrice } = useFormatters();
  const { addToCart, toggleWishlist, isInWishlist } = useShopState();
  // Keep the initial selection tied to one real variant. Null is a valid
  // variant dimension and must not fall through to another variant's options.
  const firstVariant = product.variants?.[0];
  const [storage, setStorage] = useState<number | null>(
    firstVariant ? firstVariant.storageGb : product.storageOptions[0] ?? null,
  );
  const [color, setColor] = useState<ColorKey | null>(
    firstVariant ? firstVariant.color : product.colorOptions[0] ?? null,
  );
  const [quantity, setQuantity] = useState(1);

  const variant = product.variants?.find(v => v.storageGb === storage && v.color === color);
  const stock = variant?.stock ?? 0;
  const unitPrice = variant?.price ?? product.price;
  const inStock = stock > 0;
  const saved = isInWishlist(product.id);
  const storeInfo = useStoreInfo();
  const wa = whatsappLink(storeInfo.whatsappNumber, t.commerce.product.whatsappMessage(product.name, storage ? fmtStorage(storage) : null, color ? t.colors[color] : null, fmtPrice(unitPrice)));

  const onAdd = () => {
    if (!variant || stock < quantity) return;
    addToCart({
      variantId: variant.id,
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.images[0]?.url ?? null,
      unitPrice,
      quantity,
      storageGb: storage,
      color,
      maxQuantity: Math.min(10, stock),
    });
    toast.success(t.product.addedToCart);
  };

  const onWishlist = () => {
    const added = toggleWishlist({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.images[0]?.url ?? null,
      price: product.price,
    });
    toast(added ? t.product.addedToWishlist : t.product.removedFromWishlist);
  };

  return (
    <div className="container-page py-10 md:py-16">
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <ProductGallery images={product.images} name={product.name} />

        <div className="animate-fade-up space-y-7">
          <div className="space-y-3">
            <p className="eyebrow">{product.brandName ?? brandName(product.brandSlug)}</p>
            <h1 className="text-4xl leading-tight md:text-5xl">{product.name}</h1>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="rounded-full bg-secondary px-3 py-1 font-semibold">
                {t.product.conditions[product.condition]}
              </span>
              <span className={cn("flex items-center gap-1.5 font-medium", inStock ? "text-success" : "text-destructive")}>
                <span className={cn("h-2 w-2 rounded-full", inStock ? "bg-success" : "bg-destructive")} />
                {!inStock ? t.product.outOfStock : stock <= 3 ? t.product.lowStock(stock) : t.product.inStock}
              </span>
            </div>
          </div>

          <PriceTag price={unitPrice} oldPrice={product.oldPrice} size="lg" />

          {product.storageOptions.length > 0 && (
            <fieldset>
              <legend className="mb-3 text-sm font-semibold">{t.product.storage}</legend>
              <div className="flex flex-wrap gap-2">
                {product.storageOptions.map((gb) => (
                  <Button variant="outline"
                    key={gb}
                    type="button"
                    onClick={() => setStorage(gb)}
                    aria-pressed={storage === gb}
                    className={cn(
                      "rounded-full border px-4 py-2 text-sm font-medium transition",
                      storage === gb ? "border-foreground bg-primary text-primary-foreground" : "border-foreground/15 hover:border-foreground",
                    )}
                  >
                    {fmtStorage(gb)}
                  </Button>
                ))}
              </div>
            </fieldset>
          )}

          {product.colorOptions.length > 0 && (
            <fieldset>
              <legend className="mb-3 text-sm font-semibold">
                {t.product.color}
                {color && <span className="ms-2 font-normal text-muted-foreground">{t.colors[color]}</span>}
              </legend>
              <div className="flex flex-wrap gap-2.5">
                {product.colorOptions.map((c) => (
                  <Button variant="outline"
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    aria-pressed={color === c}
                    aria-label={t.colors[c]}
                    className={cn(
                      "rounded-full p-1 ring-2 transition",
                      color === c ? "ring-accent" : "ring-transparent hover:ring-foreground/20",
                    )}
                  >
                    <ColorSwatch color={c} className="h-7 w-7" />
                  </Button>
                ))}
              </div>
            </fieldset>
          )}

          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <QuantitySelector value={quantity} max={Math.max(1, Math.min(10, stock))} onChange={setQuantity} label={t.product.quantity} />
              <Button size="lg" className="flex-1" onClick={onAdd} disabled={!inStock}>
                <ShoppingBag /> {t.product.addToCart}
              </Button>
              <Button size="icon" variant="outline" className="h-12 w-12" onClick={onWishlist} aria-pressed={saved} aria-label={saved ? t.product.inWishlist : t.product.addToWishlist}>
                <Heart className={cn(saved && "fill-accent text-accent")} />
              </Button>
            </div>
            {wa ? (
              <Button size="lg" variant="outline" className="w-full" asChild>
                <a href={wa} target="_blank" rel="noopener noreferrer">
                  <MessageCircle /> {t.product.whatsappInquiry}
                </a>
              </Button>
            ) : (
              <Button size="lg" variant="outline" className="w-full" disabled title={t.backend.whatsapp}>
                <MessageCircle /> {t.product.whatsappInquiry}
              </Button>
            )}
            {!variant && <p className="text-sm text-destructive">{t.commerce.product.comboUnavailable}</p>}
          </div>

          {description && (
            <div className="border-t pt-6">
              <h2 className="mb-3 font-sans text-sm font-bold uppercase tracking-[0.15em]">{t.product.description}</h2>
              <p className="whitespace-pre-line leading-relaxed text-muted-foreground">{description}</p>
            </div>
          )}

          <div className="border-t pt-6">
            <h2 className="mb-4 font-sans text-sm font-bold uppercase tracking-[0.15em]">{t.product.specs}</h2>
            <dl className="divide-y rounded-2xl border bg-card">
              <SpecRow label={t.product.brand} value={product.brandName ?? brandName(product.brandSlug)} />
              <SpecRow label={t.product.condition} value={t.product.conditions[product.condition]} />
              {variant?.sku && <SpecRow label={t.commerce.product.sku} value={variant.sku} />}
              {product.deviceDetails?.battery != null && <SpecRow label={t.commerce.product.battery} value={`${product.deviceDetails.battery}%`} />}
              {([ [t.commerce.product.cosmetic, locale === "ar" ? product.deviceDetails?.cosmeticAr ?? product.deviceDetails?.cosmetic : product.deviceDetails?.cosmetic], [t.commerce.product.accessories, locale === "ar" ? product.deviceDetails?.accessoriesAr ?? product.deviceDetails?.accessories : product.deviceDetails?.accessories], [t.commerce.product.warranty, locale === "ar" ? product.deviceDetails?.warrantyAr ?? product.deviceDetails?.warranty : product.deviceDetails?.warranty] ]).map(([label,value]) => label && value ? <SpecRow key={label} label={label} value={value} /> : null)}
              {product.specs.map((s) => (
                <SpecRow key={s.label} label={s.label} value={s.value} />
              ))}
            </dl>
            {product.specs.length === 0 && <p className="mt-3 text-sm text-muted-foreground">{t.product.noSpecs}</p>}
          </div>
        </div>
      </div>

      <ProductReviews reviews={reviews} productId={product.id} />
    </div>
  );
}

function SpecRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 px-4 py-3 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-end font-medium">{value}</dd>
    </div>
  );
}

export function ProductReviews({ reviews, productId }: { reviews: Review[]; productId: string }) {
  const { t } = useI18n();
  return (
    <section className="mt-20" aria-labelledby="reviews-title">
      <h2 id="reviews-title" className="mb-8 text-3xl md:text-4xl">
        {t.product.reviews}
      </h2>
      <div className="mb-8">
        <ReviewForm productId={productId} />
      </div>
      {reviews.length === 0 ? (
        <EmptyState icon={ShieldCheck} title={t.product.noReviewsTitle} text={t.product.noReviewsText} compact />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {reviews.map((r) => (
            <li key={r.id} className="rounded-3xl border bg-card p-6">
              <div className="mb-2 flex gap-0.5" aria-label={`${r.rating}/5`}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={cn("h-4 w-4", i < r.rating ? "fill-accent text-accent" : "text-foreground/20")} />
                ))}
              </div>
              <p className="leading-relaxed">{r.comment}</p>
              <p className="mt-3 text-sm font-semibold">{r.authorName}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
