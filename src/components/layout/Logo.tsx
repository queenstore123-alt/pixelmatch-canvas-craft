
import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export function CrownMark({ className }: { className?: string }) {
  return (
    <img
      src="/IMG_2738-Photoroom.png"
      alt="Queen Store"
      className={cn("h-10 w-auto object-contain", className)}
    />
  );
}

export function Logo({
  className,
  inverse = false,
}: {
  className?: string;
  inverse?: boolean;
}) {
  return (
    <Link
      to="/"
      className={cn("group inline-flex items-center gap-2.5", className)}
      aria-label="Queen Store"
    >
      <CrownMark className="h-12 w-auto transition-transform duration-300 group-hover:scale-105" />

      <span className="flex flex-col leading-none" dir="ltr">
        <span
          className={cn(
            "font-logo text-[1.45rem] font-bold tracking-[0.08em]",
            inverse ? "text-white" : "text-foreground"
          )}
        >
          QUEEN
        </span>

        <span
          className={cn(
            "mt-1 text-[0.55rem] font-bold tracking-[0.55em]",
            inverse ? "text-white/70" : "text-muted-foreground"
          )}
        >
          STORE
        </span>
      </span>
    </Link>
  );
}
