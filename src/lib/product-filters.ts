import type { CategorySlug, ColorKey, Product } from "@/types/product";
import { categorySlugs, colorKeys } from "@/config/catalog";

export type SortKey = "newest" | "price-asc" | "price-desc" | "popular";
const SORT_KEYS: SortKey[] = ["newest", "price-asc", "price-desc", "popular"];

export interface ShopSearch {
  q?: string | undefined;
  brand?: string | undefined;
  category?: CategorySlug | undefined;
  storage?: number | undefined;
  color?: ColorKey | undefined;
  min?: number | undefined;
  max?: number | undefined;
  sort?: SortKey | undefined;
}

function toNumber(value: unknown): number | undefined {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  return Number.isFinite(n) && n >= 0 ? n : undefined;
}

function toString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() !== "" ? value.trim() : undefined;
}

/** Validates untrusted URL search params into a clean ShopSearch object. */
export function parseShopSearch(raw: Record<string, unknown>): ShopSearch {
  const category = toString(raw["category"]);
  const color = toString(raw["color"]);
  const sort = toString(raw["sort"]);
  const out: ShopSearch = {};
  const q = toString(raw["q"]);
  if (q) out.q = q;
  const brand = toString(raw["brand"]);
  if (brand) out.brand = brand;
  if (category && (categorySlugs as string[]).includes(category)) out.category = category as CategorySlug;
  const storage = toNumber(raw["storage"]);
  if (storage) out.storage = storage;
  if (color && (colorKeys as string[]).includes(color)) out.color = color as ColorKey;
  const min = toNumber(raw["min"]);
  if (min !== undefined) out.min = min;
  const max = toNumber(raw["max"]);
  if (max !== undefined) out.max = max;
  if (sort && (SORT_KEYS as string[]).includes(sort)) out.sort = sort as SortKey;
  return out;
}

export function filterProducts(products: Product[], s: ShopSearch): Product[] {
  const q = s.q?.toLowerCase();
  return products.filter((p) => {
    if (q && !`${p.name} ${p.brandSlug}`.toLowerCase().includes(q)) return false;
    if (s.brand && p.brandSlug !== s.brand) return false;
    if (s.category && p.categorySlug !== s.category) return false;
    if (s.storage && !p.storageOptions.includes(s.storage)) return false;
    if (s.color && !p.colorOptions.includes(s.color)) return false;
    if (s.min !== undefined && p.price < s.min) return false;
    if (s.max !== undefined && p.price > s.max) return false;
    return true;
  });
}

export function sortProducts(products: Product[], sort: SortKey = "newest"): Product[] {
  const list = [...products];
  switch (sort) {
    case "price-asc":
      return list.sort((a, b) => a.price - b.price);
    case "price-desc":
      return list.sort((a, b) => b.price - a.price);
    case "popular":
      return list.sort((a, b) => b.salesCount - a.salesCount);
    case "newest":
    default:
      return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
}

export function countActiveFilters(s: ShopSearch): number {
  return [s.brand, s.category, s.storage, s.color, s.min, s.max].filter((v) => v !== undefined).length;
}
