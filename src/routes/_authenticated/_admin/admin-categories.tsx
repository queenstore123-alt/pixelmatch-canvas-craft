import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { useI18n } from "@/i18n";
import { supabase } from "@/integrations/supabase/client";
import { FormField, FormAlert } from "@/components/forms/AuthCard";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/_admin/admin-categories")({
  head: () => ({ meta: pageMeta("Catégories — Queen Store", "Gérez les catégories de la boutique Queen Store.", [{ name: "robots", content: "noindex" }]) }),
  component: CategoriesPage,
});

type CategoryForm = { slug: string; name_fr: string; name_ar: string; description_fr: string; description_ar: string; is_active: boolean };
const blank: CategoryForm = { slug: "", name_fr: "", name_ar: "", description_fr: "", description_ar: "", is_active: true };

function CategoriesPage() {
  const { t } = useI18n();
  const a = t.commerce.admin;
  const c = a.categories;
  const qc = useQueryClient();
  const [form, setForm] = useState<CategoryForm>(blank);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const query = useQuery({
    queryKey: ["admin-categories"],
    queryFn: async () => {
      const { data, error } = await supabase.from("categories").select("*").order("sort_order");
      if (error) throw error;
      return data;
    },
  });

  const refresh = async () => {
    await qc.invalidateQueries({ queryKey: ["admin-categories"] });
    await qc.invalidateQueries({ queryKey: ["categories"] });
  };

  const reset = () => { setForm(blank); setEditingId(null); };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug) || form.name_fr.trim().length < 1 || form.name_ar.trim().length < 1) {
      toast.error(a.saveError);
      return;
    }
    setBusy(true);
    const payload = {
      slug: form.slug.trim(),
      name_fr: form.name_fr.trim(),
      name_ar: form.name_ar.trim(),
      description_fr: form.description_fr.trim() || null,
      description_ar: form.description_ar.trim() || null,
      is_active: form.is_active,
      ...(editingId ? {} : { sort_order: (query.data?.length ?? 0) + 1 }),
    };
    const result = editingId
      ? await supabase.from("categories").update(payload).eq("id", editingId).select("id").single()
      : await supabase.from("categories").insert(payload).select("id").single();
    setBusy(false);
    if (result.error || !result.data) {
      toast.error(a.saveError);
      return;
    }
    toast.success(a.saved);
    reset();
    await refresh();
  };

  const edit = (row: NonNullable<typeof query.data>[number]) => {
    setEditingId(row.id);
    setForm({
      slug: row.slug,
      name_fr: row.name_fr,
      name_ar: row.name_ar,
      description_fr: row.description_fr ?? "",
      description_ar: row.description_ar ?? "",
      is_active: row.is_active,
    });
  };

  const toggle = async (id: string, checked: boolean) => {
    const { data, error } = await supabase.from("categories").update({ is_active: checked }).eq("id", id).select("id").single();
    if (error || !data) toast.error(a.saveError);
    else await refresh();
  };

  if (query.isPending) return <div className="container-page py-10">{a.loading}</div>;
  if (query.isError) return <div className="container-page py-10"><FormAlert tone="error">{t.account.loadError}</FormAlert></div>;

  return (
    <div className="container-page grid gap-8 py-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section className="space-y-5">
        <h1 className="text-4xl">{c.title}</h1>
        {!query.data.length ? <p className="rounded-2xl border p-5 text-muted-foreground">{c.empty}</p> : (
          <ul className="divide-y rounded-2xl border">
            {query.data.map((row) => (
              <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="font-semibold">{row.name_fr} · {row.name_ar}</p>
                  <p className="text-xs text-muted-foreground">{row.slug}</p>
                </div>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 text-xs"><Checkbox checked={row.is_active} onCheckedChange={(v) => void toggle(row.id, v === true)} />{c.active}</label>
                  <Button size="sm" variant="outline" onClick={() => edit(row)}>{a.edit}</Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
      <form onSubmit={submit} className="h-fit space-y-4 rounded-2xl border bg-card p-5">
        <h2 className="text-2xl">{editingId ? c.edit : c.add}</h2>
        <FormField id="category-slug" label={c.slug} value={form.slug} onChange={(e) => setForm((v) => ({ ...v, slug: e.target.value }))} maxLength={120} />
        <FormField id="category-name-fr" label={c.nameFr} value={form.name_fr} onChange={(e) => setForm((v) => ({ ...v, name_fr: e.target.value }))} maxLength={120} />
        <FormField id="category-name-ar" label={c.nameAr} value={form.name_ar} onChange={(e) => setForm((v) => ({ ...v, name_ar: e.target.value }))} maxLength={120} />
        <div><Label htmlFor="category-desc-fr">{c.descriptionFr}</Label><Textarea id="category-desc-fr" value={form.description_fr} onChange={(e) => setForm((v) => ({ ...v, description_fr: e.target.value }))} maxLength={1000} /></div>
        <div><Label htmlFor="category-desc-ar">{c.descriptionAr}</Label><Textarea id="category-desc-ar" value={form.description_ar} onChange={(e) => setForm((v) => ({ ...v, description_ar: e.target.value }))} maxLength={1000} /></div>
        <label className="flex items-center gap-2 text-sm"><Checkbox checked={form.is_active} onCheckedChange={(v) => setForm((current) => ({ ...current, is_active: v === true }))} />{c.active}</label>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={busy}>{busy ? a.loading : a.save}</Button>
          {editingId && <Button type="button" variant="outline" onClick={reset}>{a.cancel}</Button>}
        </div>
      </form>
    </div>
  );
}
