import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SearchX } from "lucide-react";

import { EmptyState } from "@/components/common/EmptyState";
import { ProductDetails } from "@/components/product/ProductDetails";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";
import { productQuery, productReviewsQuery } from "@/services/products";

export const Route = createFileRoute("/produit/$slug")({
  loader: async ({ context, params }) => {
    const product = await context.queryClient.ensureQueryData(productQuery(params.slug));
    if (product) await context.queryClient.ensureQueryData(productReviewsQuery(product.id));
    return { name: product?.name ?? null, description: product?.description ?? null };
  },
  head: ({ loaderData }) => {
    const title = loaderData?.name ? `${loaderData.name} — Queen Store` : "Produit — Queen Store";
    const description = loaderData?.description || "Fiche produit Queen Store : état, stockage, couleur et prix en dinar tunisien.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(loaderData?.name ? [] : [{ name: "robots", content: "noindex" }]),
      ],
    };
  },
  component: ProductPage,
});

function ProductPage() {
  const { slug } = Route.useParams();
  const { data: product } = useSuspenseQuery(productQuery(slug));
  if (!product) return <ProductMissing />;
  return <ProductWithReviews productId={product.id} slug={slug} />;
}

function ProductWithReviews({ productId, slug }: { productId: string; slug: string }) {
  const { data: product } = useSuspenseQuery(productQuery(slug));
  const { data: reviews } = useSuspenseQuery(productReviewsQuery(productId));
  if (!product) return <ProductMissing />;
  return <ProductDetails product={product} reviews={reviews} />;
}

function ProductMissing() {
  const { t } = useI18n();
  return (
    <div className="container-page py-16 md:py-24">
      <EmptyState
        icon={SearchX}
        title={t.product.notFoundTitle}
        text={t.product.notFoundText}
        action={
          <Button asChild>
            <Link to="/boutique">{t.nav.shop}</Link>
          </Button>
        }
      />
    </div>
  );
}
