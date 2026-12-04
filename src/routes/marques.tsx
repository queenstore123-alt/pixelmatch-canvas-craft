import { brandsQuery } from "@/services/products";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { BrandTile } from "@/components/catalog/BrandTile";
import { PageHeader } from "@/components/layout/PageHeader";

import { useI18n } from "@/i18n";

export const Route = createFileRoute("/marques")({
  head: () => ({
    meta: [
      { title: "Marques — Queen Store" },
      { name: "description", content: "Parcourez les smartphones Queen Store par marque : Apple, Samsung, Xiaomi et plus." },
      { property: "og:title", content: "Marques — Queen Store" },
      { property: "og:description", content: "Trouvez votre smartphone par marque chez Queen Store." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BrandsPage,
});

function BrandsPage() {
  const { data: brands = [] } = useQuery(brandsQuery());
  const { t } = useI18n();
  return (
    <>
      <PageHeader eyebrow={t.brandsPage.eyebrow} title={t.brandsPage.title} subtitle={t.brandsPage.subtitle} />
      <div className="container-page grid grid-cols-2 gap-3 py-12 sm:gap-4 md:grid-cols-3 md:py-16 lg:grid-cols-4">
        {brands.map((b) => (
          <BrandTile key={b.slug} brand={b} />
        ))}
      </div>
    </>
  );
}
