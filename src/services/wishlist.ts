import { supabase } from "@/integrations/supabase/client";
import type { WishlistItem } from "@/types/cart";

/**
 * Account wishlist (signed-in customers). Row-level security limits every
 * read and write to the signed-in user's own rows.
 */

interface WishlistRow {
  product_id: string;
  product: {
    id: string;
    slug: string;
    name: string;
    price: number;
    images: { url: string; sort_order: number }[] | null;
  } | null;
}

export async function fetchAccountWishlist(userId: string): Promise<WishlistItem[]> {
  const { data, error } = await supabase
    .from("wishlists")
    .select("product_id, product:products(id, slug, name, price, images:product_images(url, sort_order))")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return ((data ?? []) as unknown as WishlistRow[]).flatMap((row) => {
    if (!row.product) return []; // product no longer published
    const image = [...(row.product.images ?? [])].sort((a, b) => a.sort_order - b.sort_order).find((i) => i.url)?.url ?? null;
    return [{ productId: row.product.id, slug: row.product.slug, name: row.product.name, image, price: Number(row.product.price) }];
  });
}

export async function addToAccountWishlist(userId: string, productIds: string[]): Promise<void> {
  if (productIds.length === 0) return;
  const { error } = await supabase
    .from("wishlists")
    .upsert(productIds.map((product_id) => ({ user_id: userId, product_id })), { onConflict: "user_id,product_id", ignoreDuplicates: true });
  if (error) throw error;
}

export async function removeFromAccountWishlist(userId: string, productId: string): Promise<void> {
  const { error } = await supabase.from("wishlists").delete().eq("user_id", userId).eq("product_id", productId);
  if (error) throw error;
}
