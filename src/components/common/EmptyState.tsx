import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function EmptyState({
  icon: Icon,
  title,
  text,
  action,
  className,
  compact = false,
}: {
  icon: LucideIcon;
  title: string;
  text?: string;
  action?: ReactNode;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-3xl border border-dashed border-foreground/15 bg-card/50 text-center",
        compact ? "px-6 py-10" : "px-6 py-16 md:py-24",
        className,
      )}
    >
      <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-accent-soft text-accent">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </span>
      <h3 className={cn("text-balance", compact ? "text-2xl" : "text-3xl")}>{title}</h3>
      {text && <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">{text}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
