import { createFileRoute } from "@tanstack/react-router";

import { CategoryCard } from "@/components/catalog/CategoryCard";
import { PageHeader } from "@/components/layout/PageHeader";
import { categorySlugs } from "@/config/catalog";
import { useI18n } from "@/i18n";

export const Route = createFileRoute("/categories")({
  head: () => ({
    meta: [
      { title: "Catégories — Queen Store" },
      { name: "description", content: "Smartphones reconditionnés, d'occasion, comme neufs, haut de gamme ou petit budget chez Queen Store." },
      { property: "og:title", content: "Catégories — Queen Store" },
      { property: "og:description", content: "Choisissez votre smartphone selon son état ou votre budget." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CategoriesPage,
});

function CategoriesPage() {
  const { t } = useI18n();
  return (
    <>
      <PageHeader eyebrow={t.categories.eyebrow} title={t.categories.title} subtitle={t.categories.subtitle} />
      <div className="container-page grid gap-4 py-12 sm:grid-cols-2 md:py-16 lg:grid-cols-3">
        {categorySlugs.map((c, i) => (
          <div key={c} className="min-h-56">
            <CategoryCard slug={c} featured={i === 0} />
          </div>
        ))}
      </div>
    </>
  );
}
