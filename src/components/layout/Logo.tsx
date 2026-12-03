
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
}: {
  className?: string;
  inverse?: boolean;
}) {
  return (
    <Link
      to="/"
      className={cn("inline-flex items-center", className)}
      aria-label="Queen Store"
    >
      <img
        src="/IMG_2738-Photoroom.png"
        alt="QUEEN STORE"
        className="h-12 w-auto max-w-[180px] object-contain"
      />
    </Link>
  );
}
