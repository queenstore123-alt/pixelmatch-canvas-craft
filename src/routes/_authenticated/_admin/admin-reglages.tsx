import { useEffect, useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { useI18n } from "@/i18n";
import { supabase } from "@/integrations/supabase/client";
import { governorates } from "@/config/governorates";
import { FormField, FormAlert } from "@/components/forms/AuthCard";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/_admin/admin-reglages")({
  head: () => ({ meta: pageMeta("Réglages — Queen Store", "Réglages de la boutique Queen Store.", [{ name: "robots", content: "noindex" }]) }),
  component: SettingsPage,
});

type SettingsForm = {
  store_name: string; whatsapp_number: string; phone: string; email: string; address: string;
  opening_hours_fr: string; opening_hours_ar: string; instagram_url: string; facebook_url: string;
  tiktok_url: string; delivery_enabled: boolean; default_delivery_fee: string;
  free_delivery_threshold: string; delivery_days_min: string; delivery_days_max: string;
};

type DeliveryZone = {
  id: string; zone_name_fr: string; zone_name_ar: string; governorates: string[];
  fee: string; free_shipping_threshold: string; estimated_days_min: string;
  estimated_days_max: string; is_active: boolean;
};

const empty: SettingsForm = {
  store_name: "Queen Store", whatsapp_number: "", phone: "", email: "", address: "",
  opening_hours_fr: "", opening_hours_ar: "", instagram_url: "", facebook_url: "", tiktok_url: "",
  delivery_enabled: false, default_delivery_fee: "", free_delivery_threshold: "",
  delivery_days_min: "", delivery_days_max: "",
};
const numberOrNull = (value: string) => value.trim() === "" ? null : Number(value);

function SettingsPage() {
  const { t } = useI18n();
  const a = t.commerce.admin;
  const c = a.settings;
  const qc = useQueryClient();
  const [form, setForm] = useState<SettingsForm>(empty);
  const [zones, setZones] = useState<DeliveryZone[]>([]);
  const [busy, setBusy] = useState(false);
  const [zoneBusy, setZoneBusy] = useState<string | null>(null);
  const [initializingZones, setInitializingZones] = useState(false);

  const query = useQuery({
    queryKey: ["admin-store-settings"],
    queryFn: async () => {
      const { data, error } = await supabase.from("store_settings").select("*").limit(1).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  const zonesQuery = useQuery({
    queryKey: ["admin-delivery-zones"],
    queryFn: async () => {
      const { data, error } = await supabase.from("delivery_settings").select("*").order("sort_order").order("zone_name_fr");
      if (error) throw error;
      return data ?? [];
    },
  });

  useEffect(() => {
    if (!query.data) return;
    const row = query.data;
    setForm({
      store_name: row.store_name ?? "Queen Store", whatsapp_number: row.whatsapp_number ?? "",
      phone: row.phone ?? "", email: row.email ?? "", address: row.address ?? "",
      opening_hours_fr: row.opening_hours_fr ?? "", opening_hours_ar: row.opening_hours_ar ?? "",
      instagram_url: row.instagram_url ?? "", facebook_url: row.facebook_url ?? "",
      tiktok_url: row.tiktok_url ?? "", delivery_enabled: row.delivery_enabled,
      default_delivery_fee: row.default_delivery_fee == null ? "" : String(row.default_delivery_fee),
      free_delivery_threshold: row.free_delivery_threshold == null ? "" : String(row.free_delivery_threshold),
      delivery_days_min: row.delivery_days_min == null ? "" : String(row.delivery_days_min),
      delivery_days_max: row.delivery_days_max == null ? "" : String(row.delivery_days_max),
    });
  }, [query.data]);

  useEffect(() => {
    if (!zonesQuery.data) return;
    setZones(zonesQuery.data.map((row) => ({
      id: row.id, zone_name_fr: row.zone_name_fr, zone_name_ar: row.zone_name_ar,
      governorates: row.governorates ?? [], fee: String(row.fee ?? 0),
      free_shipping_threshold: row.free_shipping_threshold == null ? "" : String(row.free_shipping_threshold),
      estimated_days_min: row.estimated_days_min == null ? "" : String(row.estimated_days_min),
      estimated_days_max: row.estimated_days_max == null ? "" : String(row.estimated_days_max),
      is_active: row.is_active,
    })));
  }, [zonesQuery.data]);

  const set = (key: keyof SettingsForm, value: string | boolean) => setForm((current) => ({ ...current, [key]: value }));
  const setZone = (id: string, key: keyof DeliveryZone, value: string | boolean) =>
    setZones((current) => current.map((zone) => zone.id === id ? { ...zone, [key]: value } as DeliveryZone : zone));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!query.data?.id) { toast.error(a.saveError); return; }
    const fee = numberOrNull(form.default_delivery_fee);
    const threshold = numberOrNull(form.free_delivery_threshold);
    const minDays = numberOrNull(form.delivery_days_min);
    const maxDays = numberOrNull(form.delivery_days_max);
    if ([fee, threshold, minDays, maxDays].some((n) => n !== null && (!Number.isFinite(n) || n < 0)) ||
      (minDays !== null && maxDays !== null && minDays > maxDays)) { toast.error(a.saveError); return; }
    if (form.whatsapp_number && !/^[0-9]{8,15}$/.test(form.whatsapp_number)) { toast.error(a.saveError); return; }
    setBusy(true);
    const { data, error } = await supabase.from("store_settings").update({
      store_name: form.store_name.trim(), whatsapp_number: form.whatsapp_number.trim() || null,
      phone: form.phone.trim() || null, email: form.email.trim() || null, address: form.address.trim() || null,
      opening_hours_fr: form.opening_hours_fr.trim() || null, opening_hours_ar: form.opening_hours_ar.trim() || null,
      instagram_url: form.instagram_url.trim() || null, facebook_url: form.facebook_url.trim() || null,
      tiktok_url: form.tiktok_url.trim() || null, delivery_enabled: form.delivery_enabled,
      default_delivery_fee: fee, free_delivery_threshold: threshold,
      delivery_days_min: minDays, delivery_days_max: maxDays,
    }).eq("id", query.data.id).select("id").single();
    setBusy(false);
    if (error || !data) { toast.error(a.saveError); return; }
    toast.success(a.saved);
    await qc.invalidateQueries({ queryKey: ["admin-store-settings"] });
    await qc.invalidateQueries({ queryKey: ["store-settings"] });
  };

  const initializeMissingGovernorates = async () => {
    const existing = new Set((zonesQuery.data ?? []).flatMap((zone) => zone.governorates ?? []));
    const missing = governorates.filter((governorate) => !existing.has(governorate.fr));
    if (missing.length === 0) { toast.success(c.allZonesReady); return; }
    setInitializingZones(true);
    const { error } = await supabase.from("delivery_settings").insert(missing.map((governorate) => ({
      zone_name_fr: governorate.fr, zone_name_ar: governorate.ar, governorates: [governorate.fr],
      fee: 0, is_active: false, sort_order: governorates.findIndex((item) => item.fr === governorate.fr) + 1,
    })));
    setInitializingZones(false);
    if (error) { toast.error(a.saveError); return; }
    toast.success(a.saved);
    await qc.invalidateQueries({ queryKey: ["admin-delivery-zones"] });
  };

  const saveZone = async (zone: DeliveryZone) => {
    const fee = numberOrNull(zone.fee);
    const threshold = numberOrNull(zone.free_shipping_threshold);
    const minDays = numberOrNull(zone.estimated_days_min);
    const maxDays = numberOrNull(zone.estimated_days_max);
    if (fee === null || [fee, threshold, minDays, maxDays].some((n) => n !== null && (!Number.isFinite(n) || n < 0)) ||
      (minDays !== null && maxDays !== null && minDays > maxDays)) { toast.error(a.saveError); return; }
    setZoneBusy(zone.id);
    const { data, error } = await supabase.from("delivery_settings").update({
      fee, free_shipping_threshold: threshold, estimated_days_min: minDays,
      estimated_days_max: maxDays, is_active: zone.is_active,
    }).eq("id", zone.id).select("id").single();
    setZoneBusy(null);
    if (error || !data) { toast.error(a.saveError); return; }
    toast.success(a.saved);
    await qc.invalidateQueries({ queryKey: ["admin-delivery-zones"] });
    await qc.invalidateQueries({ queryKey: ["store-delivery-settings"] });
  };

  if (query.isPending || zonesQuery.isPending) return <div className="container-page py-10">{a.loading}</div>;
  if (query.isError || zonesQuery.isError) return <div className="container-page py-10"><FormAlert tone="error">{t.account.loadError}</FormAlert></div>;
  if (!query.data) return <div className="container-page py-10"><FormAlert tone="error">{a.saveError}</FormAlert></div>;

  return (
    <div className="container-page max-w-5xl space-y-8 py-8">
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

      <section className="space-y-5 rounded-2xl border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h2 className="text-2xl">{c.zones}</h2><p className="mt-1 text-sm text-muted-foreground">{c.zonesHint}</p></div>
          <Button type="button" variant="outline" disabled={initializingZones} onClick={initializeMissingGovernorates}>
            {initializingZones ? a.loading : c.initializeGovernorates}
          </Button>
        </div>
        {zones.length === 0 ? <p className="text-sm text-muted-foreground">{c.emptyZones}</p> : (
          <div className="space-y-4">
            {zones.map((zone) => (
              <article key={zone.id} className="space-y-4 rounded-xl border p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div><h3 className="font-semibold">{zone.zone_name_fr} — {zone.zone_name_ar}</h3><p className="text-sm text-muted-foreground">{zone.governorates.join(", ") || "—"}</p></div>
                  <label className="flex items-center gap-2 text-sm">
                    <Checkbox checked={zone.is_active} onCheckedChange={(checked) => setZone(zone.id, "is_active", checked === true)} />
                    {c.zoneActive}
                  </label>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <FormField id={`zone-fee-${zone.id}`} label={c.zoneFee} type="number" value={zone.fee} onChange={(e) => setZone(zone.id, "fee", e.target.value)} />
                  <FormField id={`zone-threshold-${zone.id}`} label={c.zoneThreshold} type="number" value={zone.free_shipping_threshold} onChange={(e) => setZone(zone.id, "free_shipping_threshold", e.target.value)} />
                  <FormField id={`zone-days-min-${zone.id}`} label={c.zoneDaysMin} type="number" value={zone.estimated_days_min} onChange={(e) => setZone(zone.id, "estimated_days_min", e.target.value)} />
                  <FormField id={`zone-days-max-${zone.id}`} label={c.zoneDaysMax} type="number" value={zone.estimated_days_max} onChange={(e) => setZone(zone.id, "estimated_days_max", e.target.value)} />
                </div>
                <div className="flex justify-end"><Button type="button" disabled={zoneBusy === zone.id} onClick={() => saveZone(zone)}>{zoneBusy === zone.id ? a.loading : a.save}</Button></div>
              </article>
            ))}
          </div>
        )}
        <p className="text-xs text-muted-foreground">{c.zoneInactiveHint}</p>
      </section>
    </div>
  );
}
