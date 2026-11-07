import { createFileRoute, Link } from "@tanstack/react-router";
import { CreditCard } from "lucide-react";

import { BackendNotice } from "@/components/common/BackendNotice";
import { FormField } from "@/components/forms/AuthCard";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useShopState } from "@/hooks/use-cart";
import { useFormatters } from "@/hooks/use-price";
import { useI18n } from "@/i18n";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/commande")({
  head: () => ({
    meta: pageMeta("Commande — Queen Store", "Finalisez votre commande Queen Store.", [{ name: "robots", content: "noindex" }]),
  }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const { t } = useI18n();
  const { cart, cartSubtotal } = useShopState();
  const { price } = useFormatters();
  const c = t.checkout;

  return (
    <>
      <PageHeader title={c.title} subtitle={c.subtitle} />
      <div className="container-page py-12 md:py-16">
        <BackendNotice message={t.backend.orders} className="mb-8" />
        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          <form className="space-y-8" onSubmit={(e) => e.preventDefault()} aria-disabled="true">
            <fieldset disabled className="space-y-4 rounded-3xl border bg-card p-6">
              <legend className="mb-2 text-2xl font-display">{c.contact}</legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField id="firstName" label={c.firstName} autoComplete="given-name" />
                <FormField id="lastName" label={c.lastName} autoComplete="family-name" />
                <FormField id="phone" label={c.phone} type="tel" autoComplete="tel" />
                <FormField id="email" label={c.email} type="email" autoComplete="email" />
              </div>
            </fieldset>

            <fieldset disabled className="space-y-4 rounded-3xl border bg-card p-6">
              <legend className="mb-2 text-2xl font-display">{c.shipping}</legend>
              <FormField id="address" label={c.address} autoComplete="street-address" />
              <div className="grid gap-4 sm:grid-cols-3">
                <FormField id="city" label={c.city} autoComplete="address-level2" />
                <FormField id="governorate" label={c.governorate} autoComplete="address-level1" />
                <FormField id="postalCode" label={c.postalCode} autoComplete="postal-code" />
              </div>
              <div>
                <Label htmlFor="notes" className="mb-2 block text-sm font-medium">
                  {c.notes}
                </Label>
                <Textarea id="notes" />
              </div>
            </fieldset>

            <fieldset disabled className="rounded-3xl border bg-card p-6">
              <legend className="mb-2 text-2xl font-display">{c.payment}</legend>
              <p className="flex items-center gap-3 text-sm text-muted-foreground">
                <CreditCard className="h-5 w-5 shrink-0" aria-hidden="true" /> {c.paymentPending}
              </p>
            </fieldset>
          </form>

          <aside className="h-fit space-y-4 rounded-3xl border bg-card p-6 lg:sticky lg:top-28">
            <h2 className="text-2xl">{t.cart.summary}</h2>
            {cart.length === 0 ? (
              <p className="text-sm text-muted-foreground">{c.emptyCart}</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {cart.map((i) => (
                  <li key={`${i.productId}-${i.storageGb}-${i.color}`} className="flex justify-between gap-3">
                    <span className="truncate">
                      {i.quantity} × {i.name}
                    </span>
                    <span className="shrink-0 font-semibold">{price(i.unitPrice * i.quantity)}</span>
                  </li>
                ))}
              </ul>
            )}
            <div className="flex justify-between border-t pt-3">
              <span className="font-semibold">{t.cart.total}</span>
              <span className="font-bold">{price(cartSubtotal)}</span>
            </div>
            <Button size="lg" className="w-full" disabled>
              {c.placeOrder}
            </Button>
            <Button variant="link" className="w-full" asChild>
              <Link to="/panier">{t.cart.title}</Link>
            </Button>
          </aside>
        </div>
      </div>
    </>
  );
}
