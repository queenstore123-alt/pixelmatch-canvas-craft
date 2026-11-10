import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Star } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { FormAlert } from "@/components/forms/AuthCard";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import { useI18n } from "@/i18n";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

/**
 * Review form, shown only to customers with a delivered order containing the product.
 * The database re-checks eligibility on insert and keeps the review pending until approved.
 */
export function ReviewForm({ productId }: { productId: string }) {
  const { t } = useI18n();
  const p = t.product;
  const { user, loading } = useAuth();
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);

  const eligibility = useQuery({
    queryKey: ["can-review", productId, user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error: rpcError } = await supabase.rpc("can_review_product", { _product_id: productId });
      if (rpcError) throw rpcError;
      return data === true;
    },
  });

  const submit = useMutation({
    mutationFn: async () => {
      const { error: insertError } = await supabase
        .from("reviews")
        .insert({ product_id: productId, user_id: user!.id, rating, comment: comment.trim() });
      if (insertError) throw insertError;
    },
    onSuccess: () => {
      toast.success(p.reviewSubmitted);
      setComment("");
      void queryClient.invalidateQueries({ queryKey: ["can-review", productId] });
    },
    onError: () => setError(p.reviewError),
  });

  if (loading) return null;

  if (!user) {
    return (
      <p className="text-sm text-muted-foreground">
        <Link to="/connexion" className="font-semibold text-foreground underline-offset-4 hover:underline">
          {t.nav.login}
        </Link>{" "}
        — {p.reviewSignIn}
      </p>
    );
  }

  if (eligibility.isLoading) return null;
  if (!eligibility.data) return <p className="text-sm text-muted-foreground">{p.reviewEligibility}</p>;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (comment.trim().length < 3) {
      setError(t.auth.errors.required);
      return;
    }
    submit.mutate();
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-3xl border bg-card p-6" noValidate>
      <h3 className="text-2xl">{p.writeReview}</h3>
      {error && <FormAlert tone="error">{error}</FormAlert>}
      <fieldset>
        <legend className="mb-2 text-sm font-medium">{p.ratingLabel}</legend>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${n}/5`} aria-pressed={rating === n}>
              <Star className={cn("h-6 w-6", n <= rating ? "fill-accent text-accent" : "text-foreground/20")} />
            </button>
          ))}
        </div>
      </fieldset>
      <div>
        <Label htmlFor="review-comment" className="mb-2 block text-sm font-medium">
          {p.commentLabel}
        </Label>
        <Textarea id="review-comment" rows={4} maxLength={2000} value={comment} onChange={(e) => setComment(e.target.value)} />
      </div>
      <Button type="submit" disabled={submit.isPending}>
        {submit.isPending ? t.auth.wait : p.submitReview}
      </Button>
    </form>
  );
}
