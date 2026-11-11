import { describe, expect, it } from "vitest";

import { ar } from "@/i18n/ar";
import { fr } from "@/i18n/fr";
import { DEFAULT_LOCALE, getDirection } from "@/i18n";
import { addCartItem, cartSubtotal } from "@/lib/cart";
import { discountPercent, formatPrice } from "@/lib/format";
import { filterProducts, parseShopSearch, sortProducts } from "@/lib/product-filters";
import { safeRedirect } from "@/lib/auth-helpers";
import { mapProductRow, type ProductRow } from "@/lib/product-mapper";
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
    descriptionAr: null,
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

describe("database product mapping", () => {
  const row: ProductRow = {
    id: "11111111-1111-1111-1111-111111111111",
    slug: "iphone-13",
    name: "iPhone 13",
    condition: "excellent",
    price: 1450,
    compare_at_price: 1600,
    description_fr: "Très bon état",
    description_ar: null,
    specs: [{ label: "Batterie", value: "88 %" }, { bad: true }],
    is_featured: true,
    is_new_arrival: false,
    is_best_seller: false,
    is_on_offer: true,
    sales_count: 3,
    published_at: "2026-05-01T00:00:00Z",
    created_at: "2026-04-01T00:00:00Z",
    brand: { slug: "apple" },
    category: { slug: "refurbished" },
    variants: [
      { storage_gb: 256, color: "blue", stock: 2, is_active: true },
      { storage_gb: 128, color: "black", stock: 1, is_active: true },
      { storage_gb: 512, color: "red", stock: 9, is_active: false },
    ],
    images: [
      { storage_path: "p/2.jpg", url: "", alt_fr: null, sort_order: 2 },
      { storage_path: "p/1.jpg", url: "", alt_fr: "Face", sort_order: 1 },
    ],
  };
  const p = mapProductRow(row, { "p/1.jpg": "https://signed/1", "p/2.jpg": "https://signed/2" });

  it("counts stock only from active variants", () => {
    expect(p.stock).toBe(3);
    expect(p.storageOptions).toEqual([128, 256]);
  });
  it("keeps the old price only when it is higher than the price", () => {
    expect(p.oldPrice).toBe(1600);
    expect(mapProductRow({ ...row, compare_at_price: 1000 }).oldPrice).toBeNull();
  });
  it("orders images and uses signed links for stored files", () => {
    expect(p.images.map((i) => i.url)).toEqual(["https://signed/1", "https://signed/2"]);
  });
  it("ignores malformed specs", () => {
    expect(p.specs).toEqual([{ label: "Batterie", value: "88 %" }]);
  });
});

describe("post-login redirects", () => {
  it("only allows same-site paths", () => {
    expect(safeRedirect("/favoris")).toBe("/favoris");
    expect(safeRedirect("//evil.example")).toBe("/compte");
    expect(safeRedirect("https://evil.example")).toBe("/compte");
    expect(safeRedirect(undefined)).toBe("/compte");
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
