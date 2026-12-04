import type { ColorKey } from "./product";

export interface CartItem {
  variantId?: string;
  productId: string;
  slug: string;
  name: string;
  image: string | null;
  /** Unit price in TND at the time the item was added. */
  unitPrice: number;
  quantity: number;
  storageGb: number | null;
  color: ColorKey | null;
  /** Max units available when added. */
  maxQuantity: number;
}

export interface WishlistItem {
  productId: string;
  slug: string;
  name: string;
  image: string | null;
  price: number;
}
