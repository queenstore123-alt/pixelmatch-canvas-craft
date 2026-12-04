import { useQuery } from "@tanstack/react-query";
import { quoteQuery } from "@/services/checkout";
import { FormAlert } from "@/components/forms/AuthCard";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ShoppingBag, Smartphone, Trash2 } from "lucide-react";

import { EmptyState } from "@/components/common/EmptyState";
import { PageHeader } from "@/components/layout/PageHeader";
import { QuantitySelector } from "@/components/product/QuantitySelector";
import { Button } from "@/components/ui/button";
import { useShopState } from "@/hooks/use-cart";
import { useFormatters } from "@/hooks/use-price";
import { useI18n } from "@/i18n";
import { cartLineKey } from "@/lib/cart";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/panier")({
  head: () => ({ meta: pageMeta("Mon panier — Queen Store", "Vérifiez les smartphones de votre panier Queen Store.") }),
  component: CartPage,
});

function CartPage() {
  const { t } = useI18n();
  const { cart, cartCount, cartSubtotal, updateQuantity, removeFromCart } = useShopState();
  const quote = useQuery(quoteQuery(cart));
  const { price, storage } = useFormatters();

  return (
    <>
      <PageHeader title={t.cart.title} subtitle={t.cart.subtitle} />
      <div className="container-page py-12 md:py-16">
        {cart.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title={t.cart.emptyTitle}
            text={t.cart.emptyText}
            action={
              <Button asChild>
                <Link to="/boutique">{t.cart.continue}</Link>
              </Button>
            }
          />
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
            <ul className="divide-y rounded-3xl border bg-card">
              {cart.map((item) => {
                const key = cartLineKey(item);
                const live = quote.data?.lines.find(l => l.variant_id === item.variantId);
                return (
                  <li key={key} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-6">
                    <div className="flex flex-1 items-center gap-4">
                      <div className="flex h-24 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-secondary">
                        {item.image ? <img src={item.image} alt="" className="h-full w-full object-cover" /> : <Smartphone className="h-6 w-6 text-muted-foreground" />}
                      </div>
                      <div className="min-w-0">
                        <Link to="/produit/$slug" params={{ slug: item.slug }} className="font-semibold hover:text-accent">
                          {item.name}
                        </Link>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {[item.storageGb ? storage(item.storageGb) : null, item.color ? t.colors[item.color] : null].filter(Boolean).join(" · ")}
                        </p>
                        {live && !live.ok && <p className="mt-1 text-xs text-destructive">{t.commerce.cart.onlyLeft(live.stock)}</p>}
                        <p className="mt-1 text-sm font-bold">{price(live?.unit_price ?? item.unitPrice)}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <QuantitySelector value={item.quantity} max={Math.min(10, live?.stock ?? item.maxQuantity)} onChange={(q) => updateQuantity(key, q)} label={t.product.quantity} />
                      <Button variant="ghost" size="icon" onClick={() => removeFromCart(key)} aria-label={t.cart.remove}>
                        <Trash2 />
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>

            <aside className="h-fit space-y-4 rounded-3xl border bg-card p-6 lg:sticky lg:top-28">
              <h2 className="text-2xl">{t.cart.summary}</h2>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">
                    {t.cart.subtotal} ({t.cart.items(cartCount)})
                  </dt>
                  <dd className="font-semibold">{price(quote.data?.subtotal ?? cartSubtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">{t.cart.delivery}</dt>
                  <dd className="text-muted-foreground">{quote.data?.delivery_fee != null ? price(quote.data.delivery_fee) : t.commerce.cart.deliveryChoose}</dd>
                </div>
                <div className="flex justify-between border-t pt-3 text-base">
                  <dt className="font-semibold">{t.cart.total}</dt>
                  <dd className="font-bold">{quote.data?.total != null ? price(quote.data.total) : "—"}</dd>
                </div>
              </dl>
              {quote.isError && <FormAlert tone="error">{t.commerce.cart.loadError}</FormAlert>}
              {quote.data && !quote.data.all_ok && <FormAlert tone="error">{t.commerce.cart.fixIssues}</FormAlert>}
              <Button size="lg" className="w-full" disabled={!quote.data?.all_ok} asChild>
                <Link to="/commande">{t.cart.checkout}</Link>
              </Button>
              <Button variant="link" className="w-full" asChild>
                <Link to="/boutique">{t.cart.continue}</Link>
              </Button>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}
