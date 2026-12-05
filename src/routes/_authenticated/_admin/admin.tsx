import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Bell, Mail, Package, ShoppingBag, Users, type LucideIcon } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { BackendNotice } from "@/components/common/BackendNotice";
import { FormAlert } from "@/components/forms/AuthCard";
import { PageHeader } from "@/components/layout/PageHeader";
import { useI18n } from "@/i18n";
import { supabase } from "@/integrations/supabase/client";
import { pageMeta } from "@/lib/seo";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/_admin/admin")({
  head: () => ({
    meta: pageMeta("Administration — Queen Store", "Espace d'administration Queen Store.", [{ name: "robots", content: "noindex" }]),
  }),
  component: AdminPage,
});

async function countRows(table: "products" | "orders" | "profiles" | "contact_messages") {
  const { count, error } = await supabase.from(table).select("id", { count: "exact", head: true });
  if (error) throw error;
  return count ?? 0;
}

function AdminPage() {
  const { t, locale } = useI18n();
  const a = t.admin;
  const dateLocale = locale === "ar" ? "ar-TN" : "fr-TN";
  const queryClient = useQueryClient();

  const stats = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const [products, orders, customers, messages] = await Promise.all([
        countRows("products"),
        countRows("orders"),
        countRows("profiles"),
        countRows("contact_messages"),
      ]);
      return { products, orders, customers, messages };
    },
  });

  const dailyOrders = useQuery({
    queryKey: ["admin-daily-orders"],
    queryFn: async () => {
      const from = new Date();
      from.setDate(from.getDate() - 13);
      from.setHours(0, 0, 0, 0);
      const { data, error } = await supabase.from("orders")
        .select("created_at, status, total")
        .gte("created_at", from.toISOString())
        .neq("status", "cancelled")
        .order("created_at", { ascending: true });
      if (error) throw error;
      const counts = new Map<string, { orders: number; revenue: number }>();
      for (const order of data ?? []) {
        const day = order.created_at.slice(0, 10);
        const current = counts.get(day) ?? { orders: 0, revenue: 0 };\n        current.orders += 1;\n        current.revenue += Number(order.total) || 0;\n        counts.set(day, current);
      }
      return Array.from({ length: 14 }, (_, index) => {
        const date = new Date(from);
        date.setDate(from.getDate() + index);
        const key = date.toISOString().slice(0, 10);
        const totals = counts.get(key) ?? { orders: 0, revenue: 0 };\n        return { day: date.toLocaleDateString(dateLocale, { day: "2-digit", month: "2-digit" }), orders: totals.orders, revenue: Math.round(totals.revenue * 1000) / 1000 };
      });
    },
  });

  const messages = useQuery({
    queryKey: ["admin-messages"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("contact_messages")
        .select("id, name, email, message, status, created_at")
        .order("created_at", { ascending: false })
        .limit(10);
      if (error) throw error;
      return data;
    },
  });

  const notifications = useQuery({
    queryKey: ["admin-notifications"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("notifications")
        .select("id, title, body, read_at, created_at")
        .eq("audience", "admin")
        .order("created_at", { ascending: false })
        .limit(10);
      if (error) throw error;
      return data;
    },
  });

  const markNotificationRead = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("notifications")
        .update({ read_at: new Date().toISOString() })
        .eq("id", id).eq("audience", "admin");
      if (error) throw error;
    },
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["admin-notifications"] }),
  });

  const tiles: { icon: LucideIcon; label: string; value: number | undefined }[] = [
    { icon: Package, label: a.stats.products, value: stats.data?.products },
    { icon: ShoppingBag, label: a.stats.orders, value: stats.data?.orders },
    { icon: Users, label: a.stats.customers, value: stats.data?.customers },
    { icon: Mail, label: a.stats.messages, value: stats.data?.messages },
  ];

  return (
    <>
      <PageHeader title={a.title} subtitle={a.subtitle} />
      <div className="container-page space-y-8 py-12 md:py-16">
        <BackendNotice message={a.note} />
        {stats.isError && <FormAlert tone="error">{t.account.loadError}</FormAlert>}
        <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {tiles.map(({ icon: Icon, label, value }) => (
            <li key={label} className="rounded-3xl border bg-card p-5">
              <Icon className="mb-3 h-5 w-5 text-accent" aria-hidden="true" />
              <p className="text-3xl font-bold">{stats.isLoading ? "…" : (value ?? "—")}</p>
              <p className="text-sm text-muted-foreground">{label}</p>
            </li>
          ))}
        </ul>

        <section className="rounded-3xl border bg-card p-6">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
            <h2 className="text-2xl">{a.ordersChart}</h2>
            <p className="text-xs text-muted-foreground">{a.last14Days}</p>
          </div>
          {dailyOrders.isError ? <FormAlert tone="error">{t.account.loadError}</FormAlert> : dailyOrders.isLoading ? <p className="text-sm text-muted-foreground">{t.account.loading}</p> : (
            <div className="h-[260px] w-full" role="img" aria-label={a.ordersChart}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyOrders.data ?? []} margin={{ top: 8, right: 8, left: -20, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="orders" name={a.ordersChart} radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="rounded-3xl border bg-card p-6">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
            <h2 className="text-2xl">{a.revenueChart}</h2>
            <p className="text-xs text-muted-foreground">{a.last14Days}</p>
          </div>
          {dailyOrders.isError ? <FormAlert tone="error">{t.account.loadError}</FormAlert> : dailyOrders.isLoading ? <p className="text-sm text-muted-foreground">{t.account.loading}</p> : (
            <div className="h-[240px] w-full" role="img" aria-label={a.revenueChart}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dailyOrders.data ?? []} margin={{ top: 8, right: 12, left: -20, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(value) => [`${Number(value).toFixed(3)} DT`, a.revenueChart]} />
                  <Line type="monotone" dataKey="revenue" name={a.revenueChart} strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
          <p className="mt-3 text-xs text-muted-foreground">{a.revenueHint}</p>
        </section>

        <div className="grid gap-8 lg:grid-cols-2">
          <section className="rounded-3xl border bg-card p-6">
            <h2 className="mb-4 flex items-center gap-2 text-2xl">
              <Mail className="h-5 w-5 text-accent" aria-hidden="true" /> {a.recentMessages}
            </h2>
            {messages.isLoading ? (
              <p className="text-sm text-muted-foreground">{t.account.loading}</p>
            ) : messages.isError ? (
              <FormAlert tone="error">{t.account.loadError}</FormAlert>
            ) : !messages.data?.length ? (
              <p className="text-sm text-muted-foreground">{a.noMessages}</p>
            ) : (
              <ul className="divide-y">
                {messages.data.map((m) => (
                  <li key={m.id} className="py-3 text-sm">
                    <div className="flex flex-wrap justify-between gap-2">
                      <p className="font-semibold">
                        {m.name} <span className="font-normal text-muted-foreground" dir="ltr">· {m.email}</span>
                      </p>
                      <p className="text-xs text-muted-foreground">{new Date(m.created_at).toLocaleString(dateLocale)}</p>
                    </div>
                    <p className="mt-1 line-clamp-3 text-muted-foreground">{m.message}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-3xl border bg-card p-6">
            <h2 className="mb-4 flex items-center gap-2 text-2xl">
              <Bell className="h-5 w-5 text-accent" aria-hidden="true" /> {a.notifications}
            </h2>
            {notifications.isLoading ? (
              <p className="text-sm text-muted-foreground">{t.account.loading}</p>
            ) : notifications.isError ? (
              <FormAlert tone="error">{t.account.loadError}</FormAlert>
            ) : !notifications.data?.length ? (
              <p className="text-sm text-muted-foreground">{a.noNotifications}</p>
            ) : (
              <ul className="divide-y">
                {notifications.data.map((n) => (
                  <li key={n.id} className="py-3 text-sm">
                    <p className="font-semibold">{n.title}</p>
                    {n.body && <p className="mt-1 line-clamp-2 text-muted-foreground">{n.body}</p>}{!n.read_at && <div className="mt-2"><Button size="sm" variant="outline" disabled={markNotificationRead.isPending} onClick={() => markNotificationRead.mutate(n.id)}>{a.markRead}</Button></div>}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
