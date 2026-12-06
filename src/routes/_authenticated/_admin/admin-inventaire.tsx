import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { changeStock } from "@/services/admin.functions";
import { useI18n } from "@/i18n";
import { supabase } from "@/integrations/supabase/client";
import { FormAlert } from "@/components/forms/AuthCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/_admin/admin-inventaire")({
  head: () => ({ meta: pageMeta("Inventaire — Queen Store", "Suivi et ajustement du stock Queen Store.", [{ name: "robots", content: "noindex" }]) }),
  component: InventoryPage,
});

function InventoryPage() {
  const { t, locale } = useI18n();
  const c = t.commerce.admin.inventory;
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [changes, setChanges] = useState<Record<string, string>>({});
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const stock = useServerFn(changeStock);
  const variants = useQuery({
    queryKey: ["admin-inventory"],
    queryFn: async () => {
      const { data, error } = await supabase.from("product_variants")
        .select("id, product_id, storage_gb, color, sku, stock, is_active, products(name, slug)")
        .order("updated_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const movements = useQuery({
    queryKey: ["admin-inventory-movements"],
    queryFn: async () => {
      const { data, error } = await supabase.from("inventory_movements")
        .select("id, variant_id, quantity_change, movement_type, reason, created_at, product_variants(sku, storage_gb, color, products(name))")
        .order("created_at", { ascending: false }).limit(50);
      if (error) throw error;
      return data;
    },
  });
  const filtered = useMemo(() => (variants.data ?? []).filter((v) => {
    const product = Array.isArray(v.products) ? v.products[0] : v.products;
    const text = [product?.name, product?.slug, v.sku, v.color, v.storage_gb?.toString()].join(" ").toLowerCase();
    return text.includes(search.toLowerCase());
  }), [variants.data, search]);
  const apply = async (id: string) => {
    const quantity = Number(changes[id]);
    if (!Number.isInteger(quantity) || quantity === 0 || Math.abs(quantity) > 10000) {
      toast.error(c.invalidQuantity);
      return;
    }
    try {
      await stock({ data: { variant_id: id, quantity, ...(reasons[id]?.trim() ? { reason: reasons[id]!.trim() } : {}) } });
      setChanges((current) => ({ ...current, [id]: "" }));
      setReasons((current) => ({ ...current, [id]: "" }));
      toast.success(c.updated);
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["admin-inventory"] }),
        qc.invalidateQueries({ queryKey: ["admin-inventory-movements"] }),
        qc.invalidateQueries({ queryKey: ["admin-products"] }),
      ]);
    } catch {
      toast.error(c.updateError);
    }
  };
  const labelVariant = (v: { storage_gb: number | null; color: string | null; sku: string | null }) =>
    [v.storage_gb ? (v.storage_gb === 1024 ? "1 TB" : v.storage_gb + " GB") : null, v.color, v.sku].filter(Boolean).join(" · ") || "—";
  const dateLocale = locale === "ar" ? "ar-TN" : "fr-TN";

  return (
    <div className="container-page space-y-8 py-8">
      <div><h1 className="text-4xl">{c.title}</h1><p className="mt-2 text-sm text-muted-foreground">{c.hint}</p></div>
      <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={c.search} aria-label={c.search} className="max-w-lg" />
      {variants.isPending ? <p>{t.commerce.admin.loading}</p> : variants.isError ? <FormAlert tone="error">{t.account.loadError}</FormAlert> : !filtered.length ? <p className="rounded-2xl border p-6 text-muted-foreground">{c.empty}</p> : (
        <div className="overflow-x-auto rounded-2xl border">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-secondary/60"><tr>
              <th className="p-3 text-start">{c.product}</th><th className="p-3 text-start">{c.variant}</th><th className="p-3 text-start">{c.stock}</th><th className="p-3 text-start">{c.adjust}</th><th className="p-3 text-start">{c.reason}</th><th className="p-3 text-start">{c.action}</th>
            </tr></thead>
            <tbody>{filtered.map((v) => {
              const product = Array.isArray(v.products) ? v.products[0] : v.products;
              return <tr key={v.id} className="border-t">
                <td className="p-3 font-medium">{product?.name ?? "—"}</td>
                <td className="p-3 text-muted-foreground">{labelVariant(v)}</td>
                <td className="p-3"><strong>{v.stock}</strong></td>
                <td className="p-3"><Input type="number" step="1" value={changes[v.id] ?? ""} onChange={(e) => setChanges((current) => ({ ...current, [v.id]: e.target.value }))} placeholder="+5 / -1" aria-label={c.adjust + " " + (product?.name ?? "")} className="w-28" /></td>
                <td className="p-3"><Input value={reasons[v.id] ?? ""} onChange={(e) => setReasons((current) => ({ ...current, [v.id]: e.target.value }))} placeholder={c.reason} aria-label={c.reason + " " + (product?.name ?? "")} maxLength={250} className="min-w-40" /></td>
                <td className="p-3"><Button size="sm" disabled={!changes[v.id] || Number(changes[v.id]) === 0} onClick={() => void apply(v.id)}>{c.apply}</Button></td>
              </tr>;
            })}</tbody>
          </table>
        </div>
      )}
      <section className="space-y-4">
        <h2 className="text-2xl">{c.history}</h2>
        {movements.isPending ? <p>{t.commerce.admin.loading}</p> : movements.isError ? <FormAlert tone="error">{t.account.loadError}</FormAlert> : !movements.data?.length ? <p className="rounded-2xl border p-6 text-muted-foreground">{c.noHistory}</p> : (
          <div className="overflow-x-auto rounded-2xl border">
            <table className="w-full min-w-[680px] text-sm">
              <thead className="bg-secondary/60"><tr><th className="p-3 text-start">{c.date}</th><th className="p-3 text-start">{c.product}</th><th className="p-3 text-start">{c.movement}</th><th className="p-3 text-start">{c.quantity}</th></tr></thead>
              <tbody>{movements.data.map((m) => {
                const variant = Array.isArray(m.product_variants) ? m.product_variants[0] : m.product_variants;
                const product = variant && (Array.isArray(variant.products) ? variant.products[0] : variant.products);
                return <tr key={m.id} className="border-t"><td className="p-3">{new Date(m.created_at).toLocaleString(dateLocale)}</td><td className="p-3">{product?.name ?? "—"} <span className="text-muted-foreground">{variant ? labelVariant(variant) : ""}</span></td><td className="p-3">{c.types[m.movement_type as keyof typeof c.types] ?? m.movement_type}</td><td className={"p-3 font-semibold " + (m.quantity_change > 0 ? "text-emerald-600" : "text-destructive")}>{m.quantity_change > 0 ? "+" : ""}{m.quantity_change}</td></tr>;
              })}</tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
