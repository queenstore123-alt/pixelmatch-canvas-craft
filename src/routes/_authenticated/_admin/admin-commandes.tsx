import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/i18n";
import { supabase } from "@/integrations/supabase/client";
import { useFormatters } from "@/hooks/use-price";
import { FormAlert } from "@/components/forms/AuthCard";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/seo";
import { toast } from "sonner";

// Defined in drizzle/migrations/0012; remove this cast once applied and types regenerate.
type PendingRpc = (fn: string, args: Record<string, unknown>) => Promise<{ data: unknown; error: Error | null }>;

export const Route = createFileRoute("/_authenticated/_admin/admin-commandes")({
  head: () => ({ meta: pageMeta("Commandes — Queen Store", "Suivi des commandes Queen Store.", [{ name: "robots", content: "noindex" }]) }),
  component: OrdersPage,
});

const nextStatus = {
  pending: "confirmed",
  confirmed: "processing",
  processing: "shipped",
  shipped: "delivered",
} as const;

type ProgressStatus = keyof typeof nextStatus;

function OrdersPage() {
  const { t, locale } = useI18n();
  const a = t.commerce.admin;
  const c = a.orders;
  const { price } = useFormatters();
  const qc = useQueryClient();

  const orders = useQuery({
    queryKey: ["admin-orders"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("id, order_number, customer_name, customer_phone, customer_email, status, payment_status, subtotal, delivery_fee, total, governorate, city, shipping_address, address_extra, notes, created_at, items:order_items(id, product_name, sku, storage_gb, color, quantity, unit_price, line_total)")
        .order("created_at", { ascending: false })
        .limit(100);
      if (error) throw error;
      return data;
    },
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, next }: { id: string; next: "confirmed" | "processing" | "shipped" | "delivered" | "cancelled" }) => {
      const { data, error } = await (supabase.rpc as unknown as PendingRpc)("admin_update_order_status", {
        _order_id: id,
        _next_status: next,
      });
      if (error || !data) throw error ?? new Error("order_status_update_failed");
    },
    onSuccess: async () => {
      toast.success(c.updated);
      await qc.invalidateQueries({ queryKey: ["admin-orders"] });
      await qc.invalidateQueries({ queryKey: ["admin-stats"] });
    },
    onError: () => toast.error(c.updateError),
  });

  const dateLocale = locale === "ar" ? "ar-TN" : "fr-TN";

  if (orders.isPending) return <div className="container-page py-10">{a.loading}</div>;
  if (orders.isError) return <div className="container-page py-10"><FormAlert tone="error">{t.account.loadError}</FormAlert></div>;

  return (
    <div className="container-page space-y-6 py-8">
      <div>
        <h1 className="text-4xl">{c.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{c.safeFlow}</p>
      </div>
      {!orders.data.length ? (
        <p className="rounded-2xl border p-6 text-muted-foreground">{c.empty}</p>
      ) : (
        <div className="space-y-4">
          {orders.data.map((order) => {
            const next = nextStatus[order.status as ProgressStatus] ?? null;
            return (
              <article key={order.id} className="rounded-2xl border bg-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="font-semibold">{order.order_number}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{new Date(order.created_at).toLocaleString(dateLocale)}</p>
                    <p className="mt-2">{order.customer_name} · <span dir="ltr">{order.customer_phone}</span></p>
                    <p className="text-sm text-muted-foreground">{order.city}, {order.governorate}</p>
                  </div>
                  <div className="text-end">
                    <p className="font-semibold">{price(order.total)}</p>
                    <p className="mt-1 text-sm">{c.status[order.status as keyof typeof c.status] ?? order.status}</p>
                    <p className="text-xs text-muted-foreground">{c.payment[order.payment_status as keyof typeof c.payment] ?? order.payment_status}</p>
                  </div>
                </div>
                <details className="mt-4 border-t pt-4">
                  <summary className="cursor-pointer text-sm font-semibold">{c.details}</summary>
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <section>
                      <h2 className="font-semibold">{c.address}</h2>
                      <p className="mt-1 text-sm">{order.shipping_address}{order.address_extra ? ", " + order.address_extra : ""}</p>
                      {order.customer_email && <p className="mt-1 text-sm" dir="ltr">{order.customer_email}</p>}
                      {order.notes && <p className="mt-2 text-sm text-muted-foreground">{c.notes}: {order.notes}</p>}
                    </section>
                    <section>
                      <h2 className="font-semibold">{c.items}</h2>
                      <ul className="mt-2 space-y-2">
                        {order.items.map((item) => (
                          <li key={item.id} className="flex justify-between gap-3 text-sm">
                            <span>{item.quantity} × {item.product_name}{item.storage_gb ? " · " + item.storage_gb + " GB" : ""}{item.color ? " · " + item.color : ""}</span>
                            <strong>{price(item.line_total)}</strong>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-3 border-t pt-3 text-sm">
                        <p className="flex justify-between"><span>{t.cart.subtotal}</span><span>{price(order.subtotal)}</span></p>
                        <p className="flex justify-between"><span>{t.cart.delivery}</span><span>{price(order.delivery_fee)}</span></p>
                      </div>
                    </section>
                  </div>
                </details>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                  <span className="text-sm text-muted-foreground">{c.changeStatus}</span>
                  {next ? (
                    <Button
                      size="sm"
                      disabled={updateStatus.isPending}
                      onClick={() => updateStatus.mutate({ id: order.id, next })}
                    >
                      {c.next}: {c.status[next]}
                    </Button>
                  ) : (
                    <span className="text-sm text-muted-foreground">{c.noNext}</span>
                  )}
                </div>
                {(["pending", "confirmed", "processing"] as string[]).includes(order.status) && (
                  <div className="mt-3 flex justify-end border-t pt-3">
                    <Button
                      size="sm"
                      variant="destructive"
                      disabled={updateStatus.isPending}
                      onClick={() => {
                        if (window.confirm(c.cancelOrder + " — " + order.order_number + " ?")) {
                          updateStatus.mutate({ id: order.id, next: "cancelled" });
                        }
                      }}
                    >
                      {c.cancelOrder}
                    </Button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
