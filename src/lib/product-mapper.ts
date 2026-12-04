import { colorKeys } from "@/config/catalog";
import type { CategorySlug, ColorKey, Product, ProductCondition, ProductSpec, Review } from "@/types/product";

/** Shape returned by the catalog query (products + joined brand, category, variants, images). */
export interface ProductRow {
  id: string;
  slug: string;
  name: string;
  condition: ProductCondition;
  price: number;
  compare_at_price: number | null;
  description_fr: string | null;
  description_ar: string | null;
  specs: unknown;
  cosmetic_condition_fr?: string | null; cosmetic_condition_ar?: string | null; battery_health?: number | null; accessories_fr?: string | null; accessories_ar?: string | null; warranty_fr?: string | null; warranty_ar?: string | null;
  is_featured: boolean;
  is_new_arrival: boolean;
  is_best_seller: boolean;
  is_on_offer: boolean;
  sales_count: number;
  published_at: string | null;
  created_at: string;
  brand: { slug: string; name?: string } | null;
  category: { slug: string } | null;
  variants: { id?: string; price?: number | null; sku?: string | null; storage_gb: number | null; color: string | null; stock: number; is_active: boolean }[] | null;
  images: { storage_path: string | null; url: string; alt_fr: string | null; sort_order: number }[] | null;
}

export interface ReviewRow {
  id: string;
  product_id: string;
  author_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

const CATEGORY_SLUGS: CategorySlug[] = ["refurbished", "used", "like-new", "premium", "budget"];

function toSpecs(value: unknown): ProductSpec[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((s) => {
    if (s && typeof s === "object" && "label" in s && "value" in s) {
      const { label, value: v } = s as { label: unknown; value: unknown };
      if (typeof label === "string" && typeof v === "string") return [{ label, value: v }];
    }
    return [];
  });
}

/**
 * Converts a database row into the storefront Product shape.
 * `imageUrls` maps storage paths to readable (signed) links.
 */
export function mapProductRow(row: ProductRow, imageUrls: Record<string, string> = {}): Product {
  const variants = (row.variants ?? []).filter((v) => v.is_active);
  const storageOptions = [...new Set(variants.map((v) => v.storage_gb).filter((g): g is number => g != null))].sort(
    (a, b) => a - b,
  );
  const colorOptions = [
    ...new Set(variants.map((v) => v.color).filter((c): c is ColorKey => c != null && colorKeys.includes(c as ColorKey))),
  ];
  const images = [...(row.images ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((img) => ({
      url: (img.storage_path ? imageUrls[img.storage_path] : null) ?? img.url,
      alt: img.alt_fr ?? row.name,
    }))
    .filter((img) => img.url);

  const category = row.category?.slug as CategorySlug | undefined;

  return {
    brandName: row.brand?.name ?? row.brand?.slug ?? "",
    variants: variants.flatMap(v => v.id ? [{ id: v.id, storageGb: v.storage_gb, color: v.color as ColorKey | null, price: Number(v.price ?? row.price), stock: v.stock, sku: v.sku ?? null }] : []),
    deviceDetails: { cosmetic: row.cosmetic_condition_fr ?? null, cosmeticAr: row.cosmetic_condition_ar ?? null, battery: row.battery_health ?? null, accessories: row.accessories_fr ?? null, accessoriesAr: row.accessories_ar ?? null, warranty: row.warranty_fr ?? null, warrantyAr: row.warranty_ar ?? null },
    id: row.id,
    slug: row.slug,
    name: row.name,
    brandSlug: row.brand?.slug ?? "",
    categorySlug: category && CATEGORY_SLUGS.includes(category) ? category : "used",
    price: Number(row.price),
    oldPrice: row.compare_at_price != null && Number(row.compare_at_price) > Number(row.price) ? Number(row.compare_at_price) : null,
    condition: row.condition,
    storageOptions,
    colorOptions,
    images,
    specs: toSpecs(row.specs),
    description: row.description_fr ?? "",
    descriptionAr: row.description_ar,
    stock: variants.reduce((sum, v) => sum + Math.max(0, v.stock), 0),
    flags: {
      featured: row.is_featured,
      newArrival: row.is_new_arrival,
      bestSeller: row.is_best_seller,
      onOffer: row.is_on_offer,
    },
    createdAt: row.published_at ?? row.created_at,
    salesCount: row.sales_count,
  };
}

export function mapReviewRow(row: ReviewRow): Review {
  return {
    id: row.id,
    productId: row.product_id,
    authorName: row.author_name,
    rating: row.rating,
    comment: row.comment,
    createdAt: row.created_at,
  };
}
