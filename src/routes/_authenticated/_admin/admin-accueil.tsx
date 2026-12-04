import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { useI18n } from "@/i18n";
import { supabase } from "@/integrations/supabase/client";
import { FormAlert, FormField } from "@/components/forms/AuthCard";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/_admin/admin-accueil")({
  head: () => ({ meta: pageMeta("Page d'accueil — Queen Store", "Gérez les sections de la page d'accueil.", [{ name: "robots", content: "noindex" }]) }),
  component: HomepagePage,
});

function HomepagePage() {
  const { t } = useI18n();
  const a = t.commerce.admin;
  const c = a.homepage;
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: ["admin-homepage-sections"],
    queryFn: async () => {
      const { data, error } = await supabase.from("homepage_sections").select("*").order("sort_order");
      if (error) throw error;
      return data;
    },
  });

  if (query.isPending) return <div className="container-page py-10">{a.loading}</div>;
  if (query.isError) return <div className="container-page py-10"><FormAlert tone="error">{t.account.loadError}</FormAlert></div>;

  return (
    <div className="container-page space-y-6 py-8">
      <h1 className="text-4xl">{c.title}</h1>
      {!query.data.length ? <p className="rounded-2xl border p-6 text-muted-foreground">{a.products.empty}</p> : (
        <div className="space-y-4">
          {query.data.map((section) => (
            <HomepageSection
              key={section.id}
              section={section}
              onSaved={async () => {
                await qc.invalidateQueries({ queryKey: ["admin-homepage-sections"] });
                await qc.invalidateQueries({ queryKey: ["homepage-sections"] });
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function HomepageSection({ section, onSaved }: { section: { id: string; section_key: string; title_fr: string | null; title_ar: string | null; subtitle_fr: string | null; subtitle_ar: string | null; image_url: string | null; link_url: string | null; is_active: boolean; sort_order: number }; onSaved: () => Promise<void> }) {
  const { t } = useI18n();
  const c = t.commerce.admin.homepage;
  const [form, setForm] = useState({
    title_fr: section.title_fr ?? "",
    title_ar: section.title_ar ?? "",
    subtitle_fr: section.subtitle_fr ?? "",
    subtitle_ar: section.subtitle_ar ?? "",
    image_url: section.image_url ?? "",
    link_url: section.link_url ?? "",
    is_active: section.is_active,
    sort_order: String(section.sort_order),
  });
  const [busy, setBusy] = useState(false);
  const set = (key: keyof typeof form, value: string | boolean) => setForm((current) => ({ ...current, [key]: value }));

  const save = async () => {
    const order = Number(form.sort_order);
    if (!Number.isInteger(order) || order < 0 || order > 10000) {
      toast.error(t.commerce.admin.saveError);
      return;
    }
    setBusy(true);
    const { data, error } = await supabase.from("homepage_sections").update({
      title_fr: form.title_fr.trim() || null,
      title_ar: form.title_ar.trim() || null,
      subtitle_fr: form.subtitle_fr.trim() || null,
      subtitle_ar: form.subtitle_ar.trim() || null,
      image_url: form.image_url.trim() || null,
      link_url: form.link_url.trim() || null,
      is_active: form.is_active,
      sort_order: order,
    }).eq("id", section.id).select("id").single();
    setBusy(false);
    if (error || !data) {
      toast.error(t.commerce.admin.saveError);
      return;
    }
    toast.success(t.commerce.admin.saved);
    await onSaved();
  };

  return (
    <section className="space-y-4 rounded-2xl border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><p className="text-xs uppercase tracking-wider text-muted-foreground">{c.section}</p><h2 className="text-xl font-semibold">{section.section_key}</h2></div>
        <label className="flex items-center gap-2 text-sm"><Checkbox checked={form.is_active} onCheckedChange={(v) => set("is_active", v === true)} />{c.active}</label>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <FormField id={section.id + "-title-fr"} label={c.titleFr} value={form.title_fr} onChange={(e) => set("title_fr", e.target.value)} maxLength={200} />
        <FormField id={section.id + "-title-ar"} label={c.titleAr} value={form.title_ar} onChange={(e) => set("title_ar", e.target.value)} maxLength={200} />
        <div><Label htmlFor={section.id + "-subtitle-fr"}>{c.subtitleFr}</Label><Textarea id={section.id + "-subtitle-fr"} value={form.subtitle_fr} onChange={(e) => set("subtitle_fr", e.target.value)} maxLength={1000} /></div>
        <div><Label htmlFor={section.id + "-subtitle-ar"}>{c.subtitleAr}</Label><Textarea id={section.id + "-subtitle-ar"} value={form.subtitle_ar} onChange={(e) => set("subtitle_ar", e.target.value)} maxLength={1000} /></div>
        <FormField id={section.id + "-image"} label={c.image} value={form.image_url} onChange={(e) => set("image_url", e.target.value)} maxLength={1000} />
        <FormField id={section.id + "-link"} label={c.link} value={form.link_url} onChange={(e) => set("link_url", e.target.value)} maxLength={1000} />
        <FormField id={section.id + "-order"} label={c.order} type="number" value={form.sort_order} onChange={(e) => set("sort_order", e.target.value)} />
      </div>
      <Button size="sm" disabled={busy} onClick={() => void save()}>{busy ? t.commerce.admin.loading : c.save}</Button>
    </section>
  );
}
