import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { PackageOpen, Search, SearchX, SlidersHorizontal } from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";

import { EmptyState } from "@/components/common/EmptyState";
import { PageHeader } from "@/components/layout/PageHeader";
import { ProductGrid } from "@/components/product/ProductGrid";
import { ShopFilters } from "@/components/shop/ShopFilters";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useI18n } from "@/i18n";
import { countActiveFilters, filterProducts, parseShopSearch, sortProducts, type ShopSearch, type SortKey } from "@/lib/product-filters";
import { productsQuery } from "@/services/products";

const PAGE_SIZE = 12;

export const Route = createFileRoute("/boutique")({
  validateSearch: (raw: Record<string, unknown>): ShopSearch => parseShopSearch(raw),
  head: () => ({
    meta: [
      { title: "Boutique — Queen Store" },
      { name: "description", content: "Parcourez les smartphones reconditionnés et d'occasion de Queen Store : filtres par marque, stockage, couleur et prix." },
      { property: "og:title", content: "Boutique — Queen Store" },
      { property: "og:description", content: "Smartphones reconditionnés et d'occasion, prix en dinar tunisien." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery()),
  component: ShopPage,
});

function ShopPage() {
  const { t, dir } = useI18n();
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/boutique" });
  const { data: products } = useSuspenseQuery(productsQuery());
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [q, setQ] = useState(search.q ?? "");
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => setQ(search.q ?? ""), [search.q]);
  useEffect(() => setVisible(PAGE_SIZE), [search]);

  const results = useMemo(() => sortProducts(filterProducts(products, search), search.sort), [products, search]);
  const activeCount = countActiveFilters(search);

  const update = (patch: Partial<ShopSearch>) => navigate({ search: (prev) => ({ ...prev, ...patch }), replace: true });
  const reset = () => navigate({ search: {}, replace: true });

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    update({ q: q.trim() || undefined });
  };

  const sortLabels: Record<SortKey, string> = {
    newest: t.shop.sortOptions.newest,
    "price-asc": t.shop.sortOptions.priceAsc,
    "price-desc": t.shop.sortOptions.priceDesc,
    popular: t.shop.sortOptions.popular,
  };

  const filters = <ShopFilters search={search} onChange={update} onReset={reset} />;

  return (
    <>
      <PageHeader eyebrow={t.shop.eyebrow} title={t.shop.title} subtitle={t.shop.subtitle}>
        <form onSubmit={onSearch} role="search" className="relative mt-8 max-w-xl">
          <Search className="pointer-events-none absolute start-5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t.shop.searchPlaceholder}
            aria-label={t.nav.search}
            className="h-14 w-full rounded-full border border-foreground/10 bg-card ps-12 pe-32 text-sm shadow-soft outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20"
          />
          <Button type="submit" className="absolute end-2 top-1/2 -translate-y-1/2">
            {t.nav.search}
          </Button>
        </form>
      </PageHeader>

      <div className="container-page py-10 md:py-14">
        <div className="grid gap-10 lg:grid-cols-[280px_1fr]">
          <aside className="hidden lg:block" aria-label={t.shop.filters}>
            <div className="sticky top-28">
              <h2 className="mb-6 font-sans text-sm font-bold uppercase tracking-[0.18em]">{t.shop.filters}</h2>
              {filters}
            </div>
          </aside>

          <div className="min-w-0">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">{t.shop.results(results.length)}</p>
              <div className="flex items-center gap-2">
                <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
                  <SheetTrigger asChild>
                    <Button variant="outline" className="lg:hidden">
                      <SlidersHorizontal /> {t.shop.filters}
                      {activeCount > 0 && (
                        <span className="rounded-full bg-accent px-1.5 text-[0.65rem] text-accent-foreground">{activeCount}</span>
                      )}
                    </Button>
                  </SheetTrigger>
                  <SheetContent side={dir === "rtl" ? "right" : "left"} className="w-[88vw] max-w-sm overflow-y-auto">
                    <SheetTitle className="mb-6 font-sans text-sm font-bold uppercase tracking-[0.18em]">{t.shop.filters}</SheetTitle>
                    {filters}
                    <Button className="mt-3 w-full" onClick={() => setFiltersOpen(false)}>
                      {t.shop.showResults}
                    </Button>
                  </SheetContent>
                </Sheet>
                <Select value={search.sort ?? "newest"} onValueChange={(v) => update({ sort: v === "newest" ? undefined : (v as SortKey) })}>
                  <SelectTrigger className="h-10 w-[180px] rounded-full bg-card" aria-label={t.shop.sort}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(sortLabels) as SortKey[]).map((k) => (
                      <SelectItem key={k} value={k}>
                        {sortLabels[k]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {products.length === 0 ? (
              <EmptyState
                icon={PackageOpen}
                title={t.empty.inventoryTitle}
                text={t.empty.inventoryText}
                action={
                  <Button variant="outline" asChild>
                    <Link to="/">{t.common.backHome}</Link>
                  </Button>
                }
              />
            ) : results.length === 0 ? (
              <EmptyState
                icon={SearchX}
                title={t.shop.noMatchTitle}
                text={t.shop.noMatchText}
                action={<Button onClick={reset}>{t.shop.reset}</Button>}
              />
            ) : (
              <>
                <ProductGrid products={results.slice(0, visible)} className="xl:grid-cols-3" />
                {visible < results.length && (
                  <div className="mt-12 flex justify-center">
                    <Button variant="outline" size="lg" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
                      {t.shop.loadMore}
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
