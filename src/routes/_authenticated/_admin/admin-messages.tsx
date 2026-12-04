import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { useI18n } from "@/i18n";
import { supabase } from "@/integrations/supabase/client";
import { FormAlert } from "@/components/forms/AuthCard";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/_admin/admin-messages")({
  head: () => ({ meta: pageMeta("Messages — Queen Store", "Messages clients de Queen Store.", [{ name: "robots", content: "noindex" }]) }),
  component: MessagesPage,
});

function MessagesPage() {
  const { t, locale } = useI18n();
  const a = t.commerce.admin;
  const c = a.messages;
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: ["admin-contact-messages"],
    queryFn: async () => {
      const { data, error } = await supabase.from("contact_messages")
        .select("id, name, email, message, status, created_at")
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) throw error;
      return data;
    },
  });

  const update = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: "read" | "archived" }) => {
      const { data, error } = await supabase.from("contact_messages")
        .update({ status }).eq("id", id).select("id").single();
      if (error || !data) throw error ?? new Error("message_update_failed");
    },
    onSuccess: async () => {
      toast.success(c.updated);
      await qc.invalidateQueries({ queryKey: ["admin-contact-messages"] });
      await qc.invalidateQueries({ queryKey: ["admin-stats"] });
    },
    onError: () => toast.error(c.updateError),
  });

  if (query.isPending) return <div className="container-page py-10">{a.loading}</div>;
  if (query.isError) return <div className="container-page py-10"><FormAlert tone="error">{t.account.loadError}</FormAlert></div>;

  const dateLocale = locale === "ar" ? "ar-TN" : "fr-TN";
  return (
    <div className="container-page space-y-6 py-8">
      <h1 className="text-4xl">{c.title}</h1>
      {!query.data.length ? <p className="rounded-2xl border p-6 text-muted-foreground">{c.empty}</p> : (
        <ul className="space-y-4">
          {query.data.map((message) => (
            <li key={message.id} className="rounded-2xl border bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{message.name}</p>
                  <a className="text-sm text-muted-foreground underline" href={"mailto:" + message.email}>{message.email}</a>
                </div>
                <div className="text-end">
                  <p className="text-xs text-muted-foreground">{new Date(message.created_at).toLocaleString(dateLocale)}</p>
                  <p className="mt-1 text-sm font-medium">{c.status[message.status as keyof typeof c.status]}</p>
                </div>
              </div>
              <p className="mt-4 whitespace-pre-wrap text-sm">{message.message}</p>
              <div className="mt-4 flex flex-wrap gap-2 border-t pt-4">
                {message.status === "new" && <Button size="sm" variant="outline" disabled={update.isPending} onClick={() => update.mutate({ id: message.id, status: "read" })}>{c.markRead}</Button>}
                {message.status !== "archived" && <Button size="sm" variant="outline" disabled={update.isPending} onClick={() => update.mutate({ id: message.id, status: "archived" })}>{c.archive}</Button>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
