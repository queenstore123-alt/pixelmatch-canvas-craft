import { queryOptions } from "@tanstack/react-query";

import type { Product, Review } from "@/types/product";

import { fetchBrands, fetchApprovedReviews, fetchPublishedProduct, fetchPublishedProducts, fetchStoreSettings } from "./catalog.functions";

/**
 * Product data service. Reads published products from the database; the
 * store shows honest empty states while nothing is published.
 */

export function listProducts(): Promise<Product[]> {
  return fetchPublishedProducts();
}

export function getProductBySlug(slug: string): Promise<Product | null> {
  return fetchPublishedProduct({ data: { slug } });
}

export function listProductReviews(productId: string): Promise<Review[]> {
  return fetchApprovedReviews({ data: { productId } });
}

export const productsQuery = () =>
  queryOptions({ queryKey: ["products"], queryFn: listProducts, staleTime: 60_000 });

export const productQuery = (slug: string) =>
  queryOptions({ queryKey: ["product", slug], queryFn: () => getProductBySlug(slug), staleTime: 60_000 });

export const productReviewsQuery = (productId: string) =>
  queryOptions({ queryKey: ["product-reviews", productId], queryFn: () => listProductReviews(productId) });

export const storeSettingsQuery = () =>
  queryOptions({ queryKey: ["store-settings"], queryFn: () => fetchStoreSettings(), staleTime: 5 * 60_000 });

export const brandsQuery = () => queryOptions({queryKey:["brands"],queryFn:()=>fetchBrands(),staleTime:60_000});
