import { useEffect, useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { useI18n } from "@/i18n";
import { supabase } from "@/integrations/supabase/client";
import { FormField, FormAlert } from "@/components/forms/AuthCard";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/_admin/admin-reglages")({
  head: () => ({ meta: pageMeta("Réglages — Queen Store", "Réglages de la boutique Queen Store.", [{ name: "robots", content: "noindex" }]) }),
  component: SettingsPage,
});

type SettingsForm = {
  store_name: string;
  whatsapp_number: string;
  phone: string;
  email: string;
  address: string;
  opening_hours_fr: string;
  opening_hours_ar: string;
  instagram_url: string;
  facebook_url: string;
  tiktok_url: string;
  delivery_enabled: boolean;
  default_delivery_fee: string;
  free_delivery_threshold: string;
  delivery_days_min: string;
  delivery_days_max: string;
};

const empty: SettingsForm = {
  store_name: "Queen Store",
  whatsapp_number: "",
  phone: "",
  email: "",
  address: "",
  opening_hours_fr: "",
  opening_hours_ar: "",
  instagram_url: "",
  facebook_url: "",
  tiktok_url: "",
  delivery_enabled: false,
  default_delivery_fee: "",
  free_delivery_threshold: "",
  delivery_days_min: "",
  delivery_days_max: "",
};

const numberOrNull = (value: string) => value.trim() === "" ? null : Number(value);

function SettingsPage() {
  const { t } = useI18n();
  const a = t.commerce.admin;
  const c = a.settings;
  const qc = useQueryClient();
  const [form, setForm] = useState<SettingsForm>(empty);
  const [busy, setBusy] = useState(false);

  const query = useQuery({
    queryKey: ["admin-store-settings"],
    queryFn: async () => {
      const { data, error } = await supabase.from("store_settings").select("*").limit(1).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    if (!query.data) return;
    const row = query.data;
    setForm({
      store_name: row.store_name ?? "Queen Store",
      whatsapp_number: row.whatsapp_number ?? "",
      phone: row.phone ?? "",
      email: row.email ?? "",
      address: row.address ?? "",
      opening_hours_fr: row.opening_hours_fr ?? "",
      opening_hours_ar: row.opening_hours_ar ?? "",
      instagram_url: row.instagram_url ?? "",
      facebook_url: row.facebook_url ?? "",
      tiktok_url: row.tiktok_url ?? "",
      delivery_enabled: row.delivery_enabled,
      default_delivery_fee: row.default_delivery_fee == null ? "" : String(row.default_delivery_fee),
      free_delivery_threshold: row.free_delivery_threshold == null ? "" : String(row.free_delivery_threshold),
      delivery_days_min: row.delivery_days_min == null ? "" : String(row.delivery_days_min),
      delivery_days_max: row.delivery_days_max == null ? "" : String(row.delivery_days_max),
    });
  }, [query.data]);

  const set = (key: keyof SettingsForm, value: string | boolean) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!query.data?.id) {
      toast.error(a.saveError);
      return;
    }
    const fee = numberOrNull(form.default_delivery_fee);
    const threshold = numberOrNull(form.free_delivery_threshold);
    const minDays = numberOrNull(form.delivery_days_min);
    const maxDays = numberOrNull(form.delivery_days_max);
    if ([fee, threshold, minDays, maxDays].some((n) => n !== null && (!Number.isFinite(n) || n < 0))) {
      toast.error(a.saveError);
      return;
    }
    if (minDays !== null && maxDays !== null && minDays > maxDays) {
      toast.error(a.saveError);
      return;
    }
    if (form.whatsapp_number && !/^[0-9]{8,15}$/.test(form.whatsapp_number)) {
      toast.error(a.saveError);
      return;
    }
    setBusy(true);
    const { data, error } = await supabase.from("store_settings").update({
      store_name: form.store_name.trim(),
      whatsapp_number: form.whatsapp_number.trim() || null,
      phone: form.phone.trim() || null,
      email: form.email.trim() || null,
      address: form.address.trim() || null,
      opening_hours_fr: form.opening_hours_fr.trim() || null,
      opening_hours_ar: form.opening_hours_ar.trim() || null,
      instagram_url: form.instagram_url.trim() || null,
      facebook_url: form.facebook_url.trim() || null,
      tiktok_url: form.tiktok_url.trim() || null,
      delivery_enabled: form.delivery_enabled,
      default_delivery_fee: fee,
      free_delivery_threshold: threshold,
      delivery_days_min: minDays,
      delivery_days_max: maxDays,
    }).eq("id", query.data.id).select("id").single();
    setBusy(false);
    if (error || !data) {
      toast.error(a.saveError);
      return;
    }
    toast.success(a.saved);
    await qc.invalidateQueries({ queryKey: ["admin-store-settings"] });
    await qc.invalidateQueries({ queryKey: ["store-settings"] });
  };

  if (query.isPending) return <div className="container-page py-10">{a.loading}</div>;
  if (query.isError) return <div className="container-page py-10"><FormAlert tone="error">{t.account.loadError}</FormAlert></div>;
  if (!query.data) return <div className="container-page py-10"><FormAlert tone="error">{a.saveError}</FormAlert></div>;

  return (
    <div className="container-page max-w-4xl space-y-8 py-8">
      <h1 className="text-4xl">{c.store}</h1>
      <form onSubmit={submit} className="space-y-8">
        <section className="grid gap-4 rounded-2xl border bg-card p-5 sm:grid-cols-2">
          <FormField id="store-name" label={c.storeName} value={form.store_name} onChange={(e) => set("store_name", e.target.value)} maxLength={120} />
          <FormField id="store-whatsapp" label={c.whatsapp} value={form.whatsapp_number} onChange={(e) => set("whatsapp_number", e.target.value)} maxLength={15} />
          <FormField id="store-phone" label={c.phone} value={form.phone} onChange={(e) => set("phone", e.target.value)} maxLength={30} />
          <FormField id="store-email" label={c.email} type="email" value={form.email} onChange={(e) => set("email", e.target.value)} maxLength={255} />
          <FormField id="store-address" label={c.address} value={form.address} onChange={(e) => set("address", e.target.value)} maxLength={300} />
          <FormField id="store-instagram" label={c.instagram} value={form.instagram_url} onChange={(e) => set("instagram_url", e.target.value)} maxLength={500} />
          <FormField id="store-facebook" label={c.facebook} value={form.facebook_url} onChange={(e) => set("facebook_url", e.target.value)} maxLength={500} />
          <FormField id="store-tiktok" label={c.tiktok} value={form.tiktok_url} onChange={(e) => set("tiktok_url", e.target.value)} maxLength={500} />
          <FormField id="store-hours-fr" label={c.hoursFr} value={form.opening_hours_fr} onChange={(e) => set("opening_hours_fr", e.target.value)} maxLength={500} />
          <FormField id="store-hours-ar" label={c.hoursAr} value={form.opening_hours_ar} onChange={(e) => set("opening_hours_ar", e.target.value)} maxLength={500} />
        </section>
        <section className="space-y-4 rounded-2xl border bg-card p-5">
          <h2 className="text-2xl">{c.delivery}</h2>
          <label className="flex items-center gap-3 text-sm">
            <Checkbox checked={form.delivery_enabled} onCheckedChange={(checked) => set("delivery_enabled", checked === true)} />
            {c.deliveryEnabled}
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="delivery-fee" label={c.defaultFee} type="number" value={form.default_delivery_fee} onChange={(e) => set("default_delivery_fee", e.target.value)} />
            <FormField id="delivery-free-threshold" label={c.freeThreshold} type="number" value={form.free_delivery_threshold} onChange={(e) => set("free_delivery_threshold", e.target.value)} />
            <FormField id="delivery-days-min" label={c.daysMin} type="number" value={form.delivery_days_min} onChange={(e) => set("delivery_days_min", e.target.value)} />
            <FormField id="delivery-days-max" label={c.daysMax} type="number" value={form.delivery_days_max} onChange={(e) => set("delivery_days_max", e.target.value)} />
          </div>
        </section>
        <Button type="submit" disabled={busy}>{busy ? a.loading : a.save}</Button>
      </form>
    </div>
  );
}
