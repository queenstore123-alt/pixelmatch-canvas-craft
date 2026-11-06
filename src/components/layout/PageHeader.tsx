import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  children,
  className,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("bg-hero border-b", className)}>
      <div className="container-page animate-fade-up py-12 md:py-20">
        {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
        <h1 className="max-w-3xl text-balance text-4xl leading-[1.05] md:text-6xl">{title}</h1>
        {subtitle && <p className="mt-4 max-w-xl text-base text-muted-foreground md:text-lg">{subtitle}</p>}
        {children}
      </div>
    </section>
  );
}
