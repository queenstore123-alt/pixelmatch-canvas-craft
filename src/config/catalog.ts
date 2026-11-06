import type { Brand, CategorySlug, ColorKey } from "@/types/product";

/**
 * Catalog taxonomy used for navigation and filters.
 * These are filter options only — not inventory. Products come from the
 * products service, and this list will later be managed from the admin.
 */
export const brands: Brand[] = [
  { slug: "apple", name: "Apple" },
  { slug: "samsung", name: "Samsung" },
  { slug: "xiaomi", name: "Xiaomi" },
  { slug: "oppo", name: "Oppo" },
  { slug: "huawei", name: "Huawei" },
  { slug: "realme", name: "Realme" },
  { slug: "google", name: "Google" },
  { slug: "oneplus", name: "OnePlus" },
];

export const categorySlugs: CategorySlug[] = ["refurbished", "used", "like-new", "premium", "budget"];

export const storageOptions: number[] = [64, 128, 256, 512, 1024];

/** Swatch colors are product data, rendered as inline swatches. */
export const colorSwatches: Record<ColorKey, string> = {
  black: "oklch(0.2 0.005 60)",
  white: "oklch(0.98 0.005 80)",
  silver: "oklch(0.85 0.005 250)",
  gold: "oklch(0.85 0.08 85)",
  blue: "oklch(0.55 0.12 250)",
  green: "oklch(0.6 0.1 150)",
  purple: "oklch(0.55 0.12 300)",
  red: "oklch(0.55 0.2 25)",
  pink: "oklch(0.85 0.07 0)",
  titanium: "oklch(0.7 0.015 70)",
};

export const colorKeys = Object.keys(colorSwatches) as ColorKey[];

export function brandName(slug: string): string {
  return brands.find((b) => b.slug === slug)?.name ?? slug;
}

export function formatStorage(
  gb: number,
  units: { gb: string; tb: string } = { gb: "Go", tb: "To" },
): string {
  return gb >= 1024 ? `${gb / 1024} ${units.tb}` : `${gb} ${units.gb}`;
}
