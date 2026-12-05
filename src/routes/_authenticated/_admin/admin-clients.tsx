import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/i18n";
import { supabase } from "@/integrations/supabase/client";
import { FormAlert } from "@/components/forms/AuthCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/_admin/admin-clients")({
  head: () => ({ meta: pageMeta("Clients — Queen Store", "Liste des clients Queen Store.", [{ name: "robots", content: "noindex" }]) }),
  component: CustomersPage,
});

function CustomersPage() {
  const { t, locale } = useI18n();
  const c = t.commerce.admin.customers;
  const [search, setSearch] = useState("");
  const query = useQuery({
    queryKey: ["admin-customers"],
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles")
        .select("id, full_name, phone, preferred_locale, created_at")
        .order("created_at", { ascending: false })
        .limit(500);
      if (error) throw error;
      return data;
    },
  });
  const filtered = useMemo(() => (query.data ?? []).filter((row) =>
    (row.full_name ?? "").toLowerCase().includes(search.toLowerCase()) ||
    (row.phone ?? "").includes(search)
  ), [query.data, search]);
  const dateLocale = locale === "ar" ? "ar-TN" : "fr-TN";
  const exportCsv = () => {
    const columns = locale === "ar"
      ? ["الاسم", "الهاتف", "اللغة", "تاريخ التسجيل"]
      : ["Nom", "Téléphone", "Langue", "Date d'inscription"];
    const rows = filtered.map((row) => [
      row.full_name ?? "",
      row.phone ?? "",
      row.preferred_locale === "ar" ? "العربية" : "Français",
      new Date(row.created_at).toLocaleDateString(dateLocale),
    ]);
    const csvCell = (value: string) => '"' + value.replace(/"/g, '""') + '"';
    const csv = "\uFEFF" + [columns, ...rows].map((row) => row.map(csvCell).join(";")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "queen-store-clients.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  if (query.isPending) return <div className="container-page py-10">{t.commerce.admin.loading}</div>;
  if (query.isError) return <div className="container-page py-10"><FormAlert tone="error">{t.account.loadError}</FormAlert></div>;

  return (
    <div className="container-page space-y-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-4xl">{c.title}</h1><p className="mt-1 text-sm text-muted-foreground">{filtered.length} / {query.data.length}</p></div>
        <Button type="button" variant="outline" onClick={exportCsv} disabled={!filtered.length}>
          {locale === "ar" ? "تصدير CSV" : "Exporter CSV"}
        </Button>
      </div>
      <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={c.name + " / " + c.phone} aria-label={c.title} className="max-w-md" />
      {!filtered.length ? <p className="rounded-2xl border p-6 text-muted-foreground">{c.empty}</p> : (
        <div className="overflow-x-auto rounded-2xl border">
          <table className="w-full min-w-[620px] text-sm">
            <thead className="bg-secondary/60 text-start">
              <tr><th className="p-3 text-start">{c.name}</th><th className="p-3 text-start">{c.phone}</th><th className="p-3 text-start">{c.locale}</th><th className="p-3 text-start">{c.joined}</th></tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.id} className="border-t">
                  <td className="p-3 font-medium">{row.full_name || "—"}</td>
                  <td className="p-3" dir="ltr">{row.phone || "—"}</td>
                  <td className="p-3">{row.preferred_locale === "ar" ? "العربية" : "Français"}</td>
                  <td className="p-3">{new Date(row.created_at).toLocaleDateString(dateLocale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
