import { Link } from "@tanstack/react-router";

import { cn } from "@/lib/utils";

export function CrownMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("h-8 w-8", className)}>
      <circle cx="16" cy="16" r="15.25" className="fill-primary" />
      <path
        d="M8.5 20.5 7 11.5l5 3.6L16 8.5l4 6.6 5-3.6-1.5 9z"
        className="fill-accent"
        strokeLinejoin="round"
      />
      <rect x="9" y="21.6" width="14" height="1.8" rx="0.9" className="fill-primary-foreground" />
    </svg>
  );
}

export function Logo({ className, inverse = false }: { className?: string; inverse?: boolean }) {
  return (
    <Link to="/" className={cn("group inline-flex items-center gap-2.5", className)} aria-label="Queen Store">
      <CrownMark className="transition-transform duration-500 group-hover:-rotate-6" />
      <span className="flex flex-col leading-none" dir="ltr">
        <span
          className={cn(
            "font-[Instrument_Serif,serif] text-[1.45rem] tracking-[0.08em]",
            inverse ? "text-ink-foreground" : "text-foreground",
          )}
        >
          QUEEN
        </span>
        <span
          className={cn(
            "mt-0.5 text-[0.55rem] font-bold tracking-[0.55em]",
            inverse ? "text-ink-muted" : "text-muted-foreground",
          )}
        >
          STORE
        </span>
      </span>
    </Link>
  );
}
