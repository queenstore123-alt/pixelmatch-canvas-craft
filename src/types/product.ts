export type ProductCondition = "like_new" | "excellent" | "good" | "fair";

export type ColorKey =
  | "black"
  | "white"
  | "silver"
  | "gold"
  | "blue"
  | "green"
  | "purple"
  | "red"
  | "pink"
  | "titanium";

export type BrandSlug = string;
export type CategorySlug = "refurbished" | "used" | "like-new" | "premium" | "budget";

export interface ProductImage {
  url: string;
  alt: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductFlags {
  featured: boolean;
  newArrival: boolean;
  bestSeller: boolean;
  onOffer: boolean;
}

export interface ProductVariant {
  id: string; storageGb: number | null; color: ColorKey | null; price: number; stock: number; sku: string | null;
}

export interface Product {
  variants?: ProductVariant[];
  brandName?: string;
  deviceDetails?: { cosmetic: string | null; cosmeticAr: string | null; battery: number | null; accessories: string | null; accessoriesAr: string | null; warranty: string | null; warrantyAr: string | null };
  id: string;
  slug: string;
  name: string;
  brandSlug: BrandSlug;
  categorySlug: CategorySlug;
  /** Price in Tunisian Dinar (TND). */
  price: number;
  /** Previous price in TND, when the product is discounted. */
  oldPrice: number | null;
  condition: ProductCondition;
  storageOptions: number[];
  colorOptions: ColorKey[];
  images: ProductImage[];
  specs: ProductSpec[];
  /** French description (default language). */
  description: string;
  /** Arabic description, when provided. */
  descriptionAr: string | null;
  stock: number;
  flags: ProductFlags;
  /** ISO date string. */
  createdAt: string;
  /** Number of units sold, used for "best sellers" sorting. */
  salesCount: number;
}

export interface Review {
  id: string;
  productId: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Brand {
  slug: BrandSlug;
  name: string;
}

export interface Category {
  slug: CategorySlug;
}
