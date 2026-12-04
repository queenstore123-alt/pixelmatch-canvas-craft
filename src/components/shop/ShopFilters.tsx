import { brandsQuery } from "@/services/products";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ColorSwatch } from "@/components/product/ColorSwatch";
import { categorySlugs, colorKeys, storageOptions } from "@/config/catalog";
import { useFormatters } from "@/hooks/use-price";
import { useI18n } from "@/i18n";
import type { ShopSearch } from "@/lib/product-filters";
import { cn } from "@/lib/utils";

type Patch = Partial<ShopSearch>;

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm transition",
        active ? "border-foreground bg-primary text-primary-foreground" : "border-foreground/15 bg-card hover:border-foreground/50",
      )}
    >
      {children}
    </button>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-b pb-6 last:border-0">
      <legend className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">{title}</legend>
      {children}
    </fieldset>
  );
}

export function ShopFilters({ search, onChange, onReset }: { search: ShopSearch; onChange: (patch: Patch) => void; onReset: () => void }) {
  const { data: brands = [] } = useQuery(brandsQuery());
  const { t } = useI18n();
  const { storage: fmtStorage } = useFormatters();
  const [min, setMin] = useState(search.min?.toString() ?? "");
  const [max, setMax] = useState(search.max?.toString() ?? "");

  useEffect(() => {
    setMin(search.min?.toString() ?? "");
    setMax(search.max?.toString() ?? "");
  }, [search.min, search.max]);

  const applyPrice = () => {
    const toNum = (v: string) => (v.trim() === "" || Number.isNaN(Number(v)) ? undefined : Math.max(0, Number(v)));
    onChange({ min: toNum(min), max: toNum(max) });
  };

  return (
    <div className="space-y-6">
      <Group title={t.shop.brand}>
        <div className="flex flex-wrap gap-2">
          {brands.map((b) => (
            <Chip key={b.slug} active={search.brand === b.slug} onClick={() => onChange({ brand: search.brand === b.slug ? undefined : b.slug })}>
              {b.name}
            </Chip>
          ))}
        </div>
      </Group>

      <Group title={t.shop.category}>
        <div className="flex flex-wrap gap-2">
          {categorySlugs.map((c) => (
            <Chip key={c} active={search.category === c} onClick={() => onChange({ category: search.category === c ? undefined : c })}>
              {t.categories.items[c].name}
            </Chip>
          ))}
        </div>
      </Group>

      <Group title={t.shop.price}>
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            applyPrice();
          }}
        >
          <Input inputMode="numeric" placeholder={t.shop.min} value={min} onChange={(e) => setMin(e.target.value)} onBlur={applyPrice} aria-label={t.shop.min} />
          <span className="text-muted-foreground">—</span>
          <Input inputMode="numeric" placeholder={t.shop.max} value={max} onChange={(e) => setMax(e.target.value)} onBlur={applyPrice} aria-label={t.shop.max} />
        </form>
      </Group>

      <Group title={t.shop.storage}>
        <div className="flex flex-wrap gap-2">
          {storageOptions.map((gb) => (
            <Chip key={gb} active={search.storage === gb} onClick={() => onChange({ storage: search.storage === gb ? undefined : gb })}>
              {fmtStorage(gb)}
            </Chip>
          ))}
        </div>
      </Group>

      <Group title={t.shop.color}>
        <div className="flex flex-wrap gap-2">
          {colorKeys.map((c) => (
            <Chip key={c} active={search.color === c} onClick={() => onChange({ color: search.color === c ? undefined : c })}>
              <ColorSwatch color={c} className="h-3.5 w-3.5" />
              {t.colors[c]}
            </Chip>
          ))}
        </div>
      </Group>

      <Button variant="outline" className="w-full" onClick={onReset}>
        {t.shop.reset}
      </Button>
    </div>
  );
}
