import { describe, expect, it } from "vitest";

import { ar } from "@/i18n/ar";
import { fr } from "@/i18n/fr";
import { DEFAULT_LOCALE, getDirection } from "@/i18n";
import { addCartItem, cartSubtotal } from "@/lib/cart";
import { discountPercent, formatPrice } from "@/lib/format";
import { filterProducts, parseShopSearch, sortProducts } from "@/lib/product-filters";
import { listProducts } from "@/services/products";
import type { CartItem } from "@/types/cart";
import type { Product } from "@/types/product";

const NBSP = "\u00a0";

function product(over: Partial<Product>): Product {
  return {
    id: "p",
    slug: "p",
    name: "Phone",
    brandSlug: "apple",
    categorySlug: "refurbished",
    price: 1000,
    oldPrice: null,
    condition: "excellent",
    storageOptions: [128],
    colorOptions: ["black"],
    images: [],
    specs: [],
    description: "",
    stock: 1,
    flags: { featured: false, newArrival: false, bestSeller: false, onOffer: false },
    createdAt: "2026-01-01",
    salesCount: 0,
    ...over,
  };
}

describe("languages", () => {
  it("defaults to French", () => {
    expect(DEFAULT_LOCALE).toBe("fr");
  });
  it("uses RTL for Arabic and LTR for French", () => {
    expect(getDirection("ar")).toBe("rtl");
    expect(getDirection("fr")).toBe("ltr");
  });
  it("labels the switcher Français / العربية", () => {
    expect(fr.langName).toBe("Français");
    expect(ar.langName).toBe("العربية");
  });
});

describe("prices in Tunisian Dinar", () => {
  it("formats with DT and grouped thousands", () => {
    expect(formatPrice(1299)).toBe(`1${NBSP}299${NBSP}DT`);
    expect(formatPrice(450)).toBe(`450${NBSP}DT`);
  });
  it("computes the discount only when the old price is higher", () => {
    expect(discountPercent(800, 1000)).toBe(20);
    expect(discountPercent(1000, 1000)).toBeNull();
    expect(discountPercent(1000, null)).toBeNull();
  });
});

describe("no fake inventory", () => {
  it("returns no products until a backend is connected", async () => {
    expect(await listProducts()).toEqual([]);
  });
});

describe("shop filters", () => {
  const list = [
    product({ id: "a", brandSlug: "apple", price: 2000, storageOptions: [256], createdAt: "2026-02-01" }),
    product({ id: "b", brandSlug: "samsung", price: 900, colorOptions: ["blue"], createdAt: "2026-03-01" }),
  ];
  it("filters by brand, storage, color and price", () => {
    expect(filterProducts(list, { brand: "samsung" }).map((p) => p.id)).toEqual(["b"]);
    expect(filterProducts(list, { storage: 256 }).map((p) => p.id)).toEqual(["a"]);
    expect(filterProducts(list, { color: "blue" }).map((p) => p.id)).toEqual(["b"]);
    expect(filterProducts(list, { min: 1000 }).map((p) => p.id)).toEqual(["a"]);
  });
  it("sorts by price ascending", () => {
    expect(sortProducts(list, "price-asc").map((p) => p.id)).toEqual(["b", "a"]);
  });
  it("drops invalid search params", () => {
    expect(parseShopSearch({ color: "rainbow", sort: "x", min: "-5", storage: "128" })).toEqual({ storage: 128 });
  });
});

describe("cart", () => {
  const item: CartItem = {
    productId: "a",
    slug: "a",
    name: "A",
    image: null,
    unitPrice: 500,
    quantity: 2,
    storageGb: 128,
    color: "black",
    maxQuantity: 3,
  };
  it("never exceeds available stock when merging", () => {
    const cart = addCartItem(addCartItem([], item), item);
    expect(cart).toHaveLength(1);
    expect(cart[0]?.quantity).toBe(3);
  });
  it("sums the subtotal", () => {
    expect(cartSubtotal([item])).toBe(1000);
  });
});
