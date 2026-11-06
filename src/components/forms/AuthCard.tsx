import type { ReactNode } from "react";

import { BackendNotice } from "@/components/common/BackendNotice";
import { CrownMark } from "@/components/layout/Logo";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/i18n";

export function AuthCard({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer?: ReactNode }) {
  const { t } = useI18n();
  return (
    <section className="bg-hero min-h-[70vh] py-12 md:py-20">
      <div className="container-page">
        <div className="mx-auto w-full max-w-md animate-fade-up rounded-[2rem] border bg-card p-6 shadow-card sm:p-10">
          <CrownMark className="mb-6 h-10 w-10" />
          <h1 className="text-4xl">{title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
          <BackendNotice message={t.backend.auth} className="my-6" />
          {children}
          {footer && <div className="mt-6 border-t pt-6 text-center text-sm text-muted-foreground">{footer}</div>}
        </div>
      </div>
    </section>
  );
}

export function FormField({
  id,
  label,
  type = "text",
  autoComplete,
  disabled,
  className,
}: {
  id: string;
  label: string;
  type?: string;
  autoComplete?: string;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <div className={className}>
      <Label htmlFor={id} className="mb-2 block text-sm font-medium">
        {label}
      </Label>
      <Input id={id} name={id} type={type} autoComplete={autoComplete} disabled={disabled} />
    </div>
  );
}
