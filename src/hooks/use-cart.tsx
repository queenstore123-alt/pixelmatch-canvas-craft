import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { addCartItem, cartCount, cartLineKey, cartSubtotal, clampQuantity } from "@/lib/cart";
import type { CartItem, WishlistItem } from "@/types/cart";

/**
 * Guest cart & wishlist, persisted in this browser only.
 * Nothing is sent to a server; orders are not possible until a backend is connected.
 */

const CART_KEY = "queen-store-cart";
const WISHLIST_KEY = "queen-store-wishlist";

interface ShopStateValue {
  cart: CartItem[];
  wishlist: WishlistItem[];
  cartCount: number;
  cartSubtotal: number;
  addToCart: (item: CartItem) => void;
  updateQuantity: (lineKey: string, quantity: number) => void;
  removeFromCart: (lineKey: string) => void;
  toggleWishlist: (item: WishlistItem) => boolean;
  isInWishlist: (productId: string) => boolean;
  removeFromWishlist: (productId: string) => void;
}

const ShopStateContext = createContext<ShopStateValue | null>(null);

function readJson<T>(key: string): T[] {
  try {
    const raw = window.localStorage.getItem(key);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export function ShopStateProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const hydrated = useRef(false);

  useEffect(() => {
    setCart(readJson<CartItem>(CART_KEY));
    setWishlist(readJson<WishlistItem>(WISHLIST_KEY));
    hydrated.current = true;
  }, []);

  useEffect(() => {
    if (hydrated.current) window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    if (hydrated.current) window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
  }, [wishlist]);

  const addToCart = useCallback((item: CartItem) => setCart((c) => addCartItem(c, item)), []);

  const updateQuantity = useCallback((lineKey: string, quantity: number) => {
    setCart((c) =>
      c.map((i) => (cartLineKey(i) === lineKey ? { ...i, quantity: clampQuantity(quantity, i.maxQuantity) } : i)),
    );
  }, []);

  const removeFromCart = useCallback((lineKey: string) => {
    setCart((c) => c.filter((i) => cartLineKey(i) !== lineKey));
  }, []);

  const toggleWishlist = useCallback(
    (item: WishlistItem) => {
      const exists = wishlist.some((w) => w.productId === item.productId);
      setWishlist((w) => (exists ? w.filter((x) => x.productId !== item.productId) : [...w, item]));
      return !exists;
    },
    [wishlist],
  );

  const removeFromWishlist = useCallback((productId: string) => {
    setWishlist((w) => w.filter((x) => x.productId !== productId));
  }, []);

  const value = useMemo<ShopStateValue>(
    () => ({
      cart,
      wishlist,
      cartCount: cartCount(cart),
      cartSubtotal: cartSubtotal(cart),
      addToCart,
      updateQuantity,
      removeFromCart,
      toggleWishlist,
      isInWishlist: (id) => wishlist.some((w) => w.productId === id),
      removeFromWishlist,
    }),
    [cart, wishlist, addToCart, updateQuantity, removeFromCart, toggleWishlist, removeFromWishlist],
  );

  return <ShopStateContext.Provider value={value}>{children}</ShopStateContext.Provider>;
}

export function useShopState(): ShopStateValue {
  const ctx = useContext(ShopStateContext);
  if (!ctx) throw new Error("useShopState must be used inside <ShopStateProvider>");
  return ctx;
}
