import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { useAuth } from "@/hooks/use-auth";
import { addCartItem, cartCount, cartLineKey, cartSubtotal, clampQuantity } from "@/lib/cart";
import { addToAccountWishlist, fetchAccountWishlist, removeFromAccountWishlist } from "@/services/wishlist";
import type { CartItem, WishlistItem } from "@/types/cart";

/**
 * Cart (this browser only) and wishlist. The wishlist is kept in this browser for
 * guests and synced to the customer's account once they sign in.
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
  clearCart: () => void;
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
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const wishlistRef = useRef<WishlistItem[]>([]);
  wishlistRef.current = wishlist;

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

  // On sign-in: push guest favourites to the account, then load the account's list.
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    void (async () => {
      try {
        const local = readJson<WishlistItem>(WISHLIST_KEY);
        await addToAccountWishlist(userId, local.map((i) => i.productId)).catch((e: unknown) => console.error("Wishlist sync failed", e));
        const remote = await fetchAccountWishlist(userId);
        if (cancelled) return;
        setWishlist((current) => {
          const merged = [...remote];
          for (const item of current) if (!merged.some((m) => m.productId === item.productId)) merged.push(item);
          return merged;
        });
      } catch (e) {
        console.error("Loading wishlist failed", e);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [userId]);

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
      const exists = wishlistRef.current.some((w) => w.productId === item.productId);
      setWishlist((w) => (exists ? w.filter((x) => x.productId !== item.productId) : [...w, item]));
      if (userId) {
        const op = exists ? removeFromAccountWishlist(userId, item.productId) : addToAccountWishlist(userId, [item.productId]);
        op.catch((e: unknown) => console.error("Wishlist update failed", e));
      }
      return !exists;
    },
    [userId],
  );

  const removeFromWishlist = useCallback(
    (productId: string) => {
      setWishlist((w) => w.filter((x) => x.productId !== productId));
      if (userId) removeFromAccountWishlist(userId, productId).catch((e: unknown) => console.error("Wishlist update failed", e));
    },
    [userId],
  );

  const value = useMemo<ShopStateValue>(
    () => ({
      cart,
      wishlist,
      cartCount: cartCount(cart),
      cartSubtotal: cartSubtotal(cart),
      addToCart,
      updateQuantity,
      clearCart: () => setCart([]),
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
