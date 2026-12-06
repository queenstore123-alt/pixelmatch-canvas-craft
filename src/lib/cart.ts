import type { CartItem } from "@/types/cart";

export function cartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
}

export function cartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function cartLineKey(item: Pick<CartItem, "variantId" | "productId" | "storageGb" | "color">): string {
  // Variant identity is authoritative: distinct SKUs must never merge
  // merely because their displayed storage and color happen to match.
  return `${item.variantId ?? item.productId}::${item.storageGb ?? ""}::${item.color ?? ""}`;
}

export function clampQuantity(quantity: number, max: number): number {
  return Math.max(1, Math.min(Math.floor(quantity), Math.max(1, max)));
}

/** Adds an item, merging with an existing identical line and respecting stock. */
export function addCartItem(items: CartItem[], incoming: CartItem): CartItem[] {
  const key = cartLineKey(incoming);
  const existing = items.find((i) => cartLineKey(i) === key);
  if (!existing) {
    return [...items, { ...incoming, quantity: clampQuantity(incoming.quantity, incoming.maxQuantity) }];
  }
  return items.map((i) =>
    cartLineKey(i) === key
      ? { ...i, quantity: clampQuantity(i.quantity + incoming.quantity, incoming.maxQuantity) }
      : i,
  );
}
