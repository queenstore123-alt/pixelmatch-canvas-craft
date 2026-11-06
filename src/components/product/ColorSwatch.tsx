import { colorSwatches } from "@/config/catalog";
import { cn } from "@/lib/utils";
import type { ColorKey } from "@/types/product";

export function ColorSwatch({ color, className }: { color: ColorKey; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("inline-block h-4 w-4 rounded-full border border-foreground/15", className)}
      style={{ backgroundColor: colorSwatches[color] }}
    />
  );
}
