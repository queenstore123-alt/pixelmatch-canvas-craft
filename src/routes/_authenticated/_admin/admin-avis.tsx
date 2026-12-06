import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { useI18n } from "@/i18n";
import { supabase } from "@/integrations/supabase/client";
import { FormAlert } from "@/components/forms/AuthCard";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/_admin/admin-avis")({
  head: () => ({ meta: pageMeta("Avis clients — Queen Store", "Modération des avis clients Queen Store.", [{ name: "robots", content: "noindex" }]) }),
  component: ReviewsPage,
});

function ReviewsPage() {
  const { t, locale } = useI18n();
  const a = t.commerce.admin;
  const c = a.reviews;
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: ["admin-reviews"],
    queryFn: async () => {
      const { data, error } = await supabase.from("reviews")
        .select("id, author_name, rating, comment, status, created_at, product:products(name, slug)")
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) throw error;
      return data;
    },
  });

  const update = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: "approved" | "rejected" }) => {
      const { data, error } = await supabase.from("reviews")
        .update({ status }).eq("id", id).select("id").single();
      if (error || !data) throw error ?? new Error("review_update_failed");
    },
    onSuccess: async () => {
      toast.success(c.updated);
      await qc.invalidateQueries({ queryKey: ["admin-reviews"] });
      await qc.invalidateQueries({ queryKey: ["product-reviews"] });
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
          {query.data.map((review) => (
            <li key={review.id} className="rounded-2xl border bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{review.author_name}</p>
                  <p className="text-sm text-muted-foreground">{review.product?.name ?? "—"} · {review.rating}/5</p>
                </div>
                <div className="text-end">
                  <p className="text-xs text-muted-foreground">{new Date(review.created_at).toLocaleDateString(dateLocale)}</p>
                  <p className="mt-1 text-sm font-medium">{c.status[review.status as keyof typeof c.status]}</p>
                </div>
              </div>
              <p className="mt-4 whitespace-pre-wrap text-sm">{review.comment}</p>
              {review.status === "pending" && (
                <div className="mt-4 flex flex-wrap gap-2 border-t pt-4">
                  <Button size="sm" disabled={update.isPending} onClick={() => update.mutate({ id: review.id, status: "approved" })}>{c.approve}</Button>
                  <Button size="sm" variant="outline" disabled={update.isPending} onClick={() => update.mutate({ id: review.id, status: "rejected" })}>{c.reject}</Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
