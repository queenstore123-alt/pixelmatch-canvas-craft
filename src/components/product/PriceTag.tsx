import { useFormatters } from "@/hooks/use-price";
import { useI18n } from "@/i18n";
import { discountPercent } from "@/lib/format";
import { cn } from "@/lib/utils";

export function PriceTag({
  price,
  oldPrice,
  size = "md",
  className,
}: {
  price: number;
  oldPrice: number | null;
  size?: "md" | "lg";
  className?: string;
}) {
  const { t } = useI18n();
  const { price: fmt } = useFormatters();
  const discount = discountPercent(price, oldPrice);

  return (
    <div className={cn("flex flex-wrap items-baseline gap-x-3 gap-y-1", className)}>
      <span className={cn("font-bold tracking-tight text-foreground", size === "lg" ? "text-3xl" : "text-lg")}>
        {fmt(price)}
      </span>
      {discount !== null && oldPrice !== null && (
        <>
          <span className="text-sm text-muted-foreground line-through">
            <span className="sr-only">{t.product.oldPrice}: </span>
            {fmt(oldPrice)}
          </span>
          {size === "lg" && (
            <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-bold text-accent-foreground">
              -{discount}% {t.product.off}
            </span>
          )}
        </>
      )}
    </div>
  );
}
