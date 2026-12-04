import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart, Smartphone, X } from "lucide-react";

import { EmptyState } from "@/components/common/EmptyState";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { useShopState } from "@/hooks/use-cart";
import { useFormatters } from "@/hooks/use-price";
import { useI18n } from "@/i18n";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/favoris")({
  head: () => ({ meta: pageMeta("Mes favoris — Queen Store", "Retrouvez les smartphones que vous avez mis de côté chez Queen Store.") }),
  component: WishlistPage,
});

function WishlistPage() {
  const { t } = useI18n();
  const { wishlist, removeFromWishlist } = useShopState();
  const { price } = useFormatters();

  return (
    <>
      <PageHeader title={t.wishlist.title} subtitle={t.wishlist.subtitle} />
      <div className="container-page py-12 md:py-16">
        {wishlist.length === 0 ? (
          <EmptyState
            icon={Heart}
            title={t.wishlist.emptyTitle}
            text={t.wishlist.emptyText}
            action={
              <Button asChild>
                <Link to="/boutique">{t.nav.shop}</Link>
              </Button>
            }
          />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {wishlist.map((item) => (
              <li key={item.productId} className="flex items-center gap-4 rounded-3xl border bg-card p-4">
                <div className="flex h-24 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-secondary">
                  {item.image ? <img src={item.image} alt="" className="h-full w-full object-cover" /> : <Smartphone className="h-6 w-6 text-muted-foreground" />}
                </div>
                <div className="min-w-0 flex-1">
                  <Link to="/produit/$slug" params={{ slug: item.slug }} className="line-clamp-2 font-semibold hover:text-accent">
                    {item.name}
                  </Link>
                  <p className="mt-1 text-sm font-bold">{price(item.price)}</p>
                  <Button variant="link" size="sm" className="px-0" asChild><Link to="/produit/$slug" params={{slug:item.slug}}>{t.commerce.wishlist.chooseOption}</Link></Button>
                </div>
                <Button variant="ghost" size="icon-sm" onClick={() => removeFromWishlist(item.productId)} aria-label={t.wishlist.remove}>
                  <X />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
