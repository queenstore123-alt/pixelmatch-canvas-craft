import { queryOptions } from "@tanstack/react-query";

import type { Product, Review } from "@/types/product";

/**
 * Product data service.
 *
 * No backend is connected yet, so every function returns an honest empty
 * result — the store has no published inventory. When Lovable Cloud is
 * enabled, replace these bodies with real database queries; every page and
 * component already consumes these functions and handles empty states.
 */

export async function listProducts(): Promise<Product[]> {
  return [];
}

export async function getProductBySlug(_slug: string): Promise<Product | null> {
  return null;
}

export async function listProductReviews(_productId: string): Promise<Review[]> {
  return [];
}

export const productsQuery = () =>
  queryOptions({ queryKey: ["products"], queryFn: listProducts });

export const productQuery = (slug: string) =>
  queryOptions({ queryKey: ["product", slug], queryFn: () => getProductBySlug(slug) });

export const productReviewsQuery = (productId: string) =>
  queryOptions({ queryKey: ["product-reviews", productId], queryFn: () => listProductReviews(productId) });
