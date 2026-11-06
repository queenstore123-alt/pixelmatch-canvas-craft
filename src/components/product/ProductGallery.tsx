import { Smartphone } from "lucide-react";
import { useState } from "react";

import { cn } from "@/lib/utils";
import type { ProductImage } from "@/types/product";

export function ProductGallery({ images, name }: { images: ProductImage[]; name: string }) {
  const [active, setActive] = useState(0);
  const current = images[active];

  return (
    <div className="flex flex-col-reverse gap-3 md:flex-row">
      {images.length > 1 && (
        <div className="no-scrollbar flex gap-2 overflow-x-auto md:flex-col md:overflow-visible">
          {images.map((img, i) => (
            <button
              key={img.url}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`${name} ${i + 1}`}
              aria-current={i === active}
              className={cn(
                "h-20 w-16 shrink-0 overflow-hidden rounded-xl border-2 bg-card transition",
                i === active ? "border-accent" : "border-transparent opacity-70 hover:opacity-100",
              )}
            >
              <img src={img.url} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
      <div className="relative aspect-[4/5] flex-1 overflow-hidden rounded-3xl bg-card shadow-soft">
        {current ? (
          <img key={current.url} src={current.url} alt={current.alt} className="h-full w-full animate-fade-in object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            <Smartphone className="h-16 w-16" aria-hidden="true" />
          </div>
        )}
      </div>
    </div>
  );
}
