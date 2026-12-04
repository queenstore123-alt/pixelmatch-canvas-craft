import { brandsQuery } from "@/services/products";
import { useQuery } from "@tanstack/react-query";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { BrandTile } from "@/components/catalog/BrandTile";
import { CategoryCard } from "@/components/catalog/CategoryCard";
import { SectionHeading } from "@/components/common/SectionHeading";
import { Hero } from "@/components/home/Hero";
import { DeliveryInfo, Newsletter, Testimonials, WhatsAppSection, WhyChooseUs } from "@/components/home/InfoSections";
import { OffersBanner } from "@/components/home/OffersBanner";
import { ProductShowcase } from "@/components/home/ProductShowcase";
import { Button } from "@/components/ui/button";
import { categorySlugs } from "@/config/catalog";
import { useI18n } from "@/i18n";
import { sortProducts } from "@/lib/product-filters";
import { productsQuery } from "@/services/products";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Queen Store — Smartphones reconditionnés & d'occasion en Tunisie" },
      {
        name: "description",
        content: "Découvrez Queen Store : smartphones reconditionnés et d'occasion sélectionnés avec soin, prix en dinar tunisien.",
      },
      { property: "og:title", content: "Queen Store — Smartphones premium à leur juste valeur" },
      {
        property: "og:description",
        content: "Smartphones reconditionnés et d'occasion sélectionnés avec soin, en Tunisie.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery()),
  component: HomePage,
});

function HomePage() {
  const { data: brands = [] } = useQuery(brandsQuery());
  const { t } = useI18n();
  const { data: products } = useSuspenseQuery(productsQuery());

  const featured = products.filter((p) => p.flags.featured);
  const newArrivals = sortProducts(products.filter((p) => p.flags.newArrival), "newest");
  const bestSellers = sortProducts(products.filter((p) => p.flags.bestSeller), "popular");
  const offers = products.filter((p) => p.flags.onOffer);

  return (
    <>
      <Hero />
      <ProductShowcase eyebrow={t.home.featured.eyebrow} title={t.home.featured.title} products={featured} />
      <ProductShowcase eyebrow={t.home.newArrivals.eyebrow} title={t.home.newArrivals.title} products={newArrivals} />
      <OffersBanner products={offers} />
      <ProductShowcase eyebrow={t.home.bestSellers.eyebrow} title={t.home.bestSellers.title} products={bestSellers} />

      <section className="container-page py-14 md:py-20">
        <SectionHeading
          eyebrow={t.home.brands.eyebrow}
          title={t.home.brands.title}
          action={
            <Button variant="link" asChild className="h-auto px-0">
              <Link to="/marques">
                {t.common.seeAll} <ArrowRight className="rtl:rotate-180" />
              </Link>
            </Button>
          }
        />
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
          {brands.slice(0, 8).map((b) => (
            <BrandTile key={b.slug} brand={b} />
          ))}
        </div>
      </section>

      <section className="container-page py-14 md:py-20">
        <SectionHeading eyebrow={t.home.categories.eyebrow} title={t.home.categories.title} />
        <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-5">
          {categorySlugs.map((c, i) => (
            <CategoryCard key={c} slug={c} featured={i === 0} />
          ))}
        </div>
      </section>

      <WhyChooseUs />
      <DeliveryInfo />
      <Testimonials />
      <WhatsAppSection />
      <Newsletter />
    </>
  );
}
