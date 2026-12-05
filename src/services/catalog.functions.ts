import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { mapProductRow, mapReviewRow, type ProductRow, type ReviewRow } from "@/lib/product-mapper";
import type { Product, Review } from "@/types/product";

/**
 * Public catalog reads. Each handler uses a visitor-level client, so the
 * database's row-level security decides what is visible (published only).
 */

const PRODUCT_SELECT = `
  id, slug, name, condition, price, compare_at_price, description_fr, description_ar, specs, cosmetic_condition_fr, cosmetic_condition_ar, battery_health, accessories_fr, accessories_ar, warranty_fr, warranty_ar,
  is_featured, is_new_arrival, is_best_seller, is_on_offer, sales_count, published_at, created_at,
  brand:brands(slug, name), category:categories(slug),
  variants:product_variants(id, sku, price, storage_gb, color, stock, is_active),
  images:product_images(storage_path, url, alt_fr, sort_order)
`;

const SIGNED_URL_TTL_SECONDS = 60 * 60 * 24 * 7;

async function loadDb() {
  const { createPublicDbClient } = await import("@/lib/public-db.server");
  return createPublicDbClient();
}

async function signImages(db: Awaited<ReturnType<typeof loadDb>>, rows: ProductRow[]): Promise<Record<string, string>> {
  const paths = [...new Set(rows.flatMap((r) => (r.images ?? []).map((i) => i.storage_path).filter((p): p is string => !!p)))];
  if (paths.length === 0) return {};
  const { data, error } = await db.storage.from("product-images").createSignedUrls(paths, SIGNED_URL_TTL_SECONDS);
  if (error) {
    console.error("Signing product images failed", error.message);
    return {};
  }
  const out: Record<string, string> = {};
  for (const item of data ?? []) if (item.path && item.signedUrl) out[item.path] = item.signedUrl;
  return out;
}

export const fetchPublishedProducts = createServerFn({ method: "GET" }).handler(async (): Promise<Product[]> => {
  const db = await loadDb();
  const { data, error } = await db
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("status", "published")
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(500);
  if (error) {
    console.error("Loading products failed", error.message);
    return [];
  }
  const rows = (data ?? []) as unknown as ProductRow[];
  const urls = await signImages(db, rows);
  return rows.map((r) => mapProductRow(r, urls));
});

export const fetchPublishedProduct = createServerFn({ method: "GET" })
  .inputValidator((input: { slug: string }) => z.object({ slug: z.string().min(1).max(200) }).parse(input))
  .handler(async ({ data }): Promise<Product | null> => {
    const db = await loadDb();
    const { data: row, error } = await db
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("status", "published")
      .eq("slug", data.slug)
      .maybeSingle();
    if (error) {
      console.error("Loading product failed", error.message);
      return null;
    }
    if (!row) return null;
    const productRow = row as unknown as ProductRow;
    const urls = await signImages(db, [productRow]);
    return mapProductRow(productRow, urls);
  });

export const fetchApprovedReviews = createServerFn({ method: "GET" })
  .inputValidator((input: { productId: string }) => z.object({ productId: z.string().uuid() }).parse(input))
  .handler(async ({ data }): Promise<Review[]> => {
    const db = await loadDb();
    const { data: rows, error } = await db
      .from("reviews")
      .select("id, product_id, author_name, rating, comment, created_at")
      .eq("product_id", data.productId)
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) {
      console.error("Loading reviews failed", error.message);
      return [];
    }
    return ((rows ?? []) as ReviewRow[]).map(mapReviewRow);
  });

export interface PublicStoreSettings {
  storeName: string;
  whatsappNumber: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  openingHoursFr: string | null;
  openingHoursAr: string | null;
  instagramUrl: string | null;
  facebookUrl: string | null;
  tiktokUrl: string | null;
}

export const fetchStoreSettings = createServerFn({ method: "GET" }).handler(async (): Promise<PublicStoreSettings | null> => {
  const db = await loadDb();
  const { data, error } = await db
    .from("store_settings")
    .select("store_name, whatsapp_number, phone, email, address, opening_hours_fr, opening_hours_ar, instagram_url, facebook_url, tiktok_url")
    .maybeSingle();
  if (error || !data) {
    if (error) console.error("Loading store settings failed", error.message);
    return null;
  }
  return {
    storeName: data.store_name,
    whatsappNumber: data.whatsapp_number,
    phone: data.phone,
    email: data.email,
    address: data.address,
    openingHoursFr: data.opening_hours_fr,
    openingHoursAr: data.opening_hours_ar,
    instagramUrl: data.instagram_url,
    facebookUrl: data.facebook_url,
    tiktokUrl: data.tiktok_url,
  };
});

const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  message: z.string().trim().min(10).max(4000),
});

export type ContactInput = z.infer<typeof contactSchema>;

/** Contact form: validated here, then validated and rate-limited again in the database. */
export const submitContactMessage = createServerFn({ method: "POST" })
  .inputValidator((input: ContactInput) => contactSchema.parse(input))
  .handler(async ({ data }): Promise<{ ok: true } | { ok: false; error: "rate_limited" | "invalid" | "unavailable" }> => {
    const db = await loadDb();
    const { error } = await db.rpc("submit_contact_message", {
      _name: data.name,
      _email: data.email,
      _message: data.message,
      ...(data.phone ? { _phone: data.phone } : {}),
    });
    if (!error) return { ok: true };
    if (error.message.includes("rate_limited")) return { ok: false, error: "rate_limited" };
    if (error.message.startsWith("invalid_")) return { ok: false, error: "invalid" };
    console.error("Contact submission failed", error.message);
    return { ok: false, error: "unavailable" };
  });

export const fetchBrands = createServerFn({ method: "GET" }).handler(async () => {
 const db = await loadDb(); const {data,error} = await db.from("brands").select("id,slug,name").eq("is_active",true).order("sort_order"); if(error) throw new Error("catalog_unavailable"); return data ?? [];
});
