import { Clock } from "lucide-react";

import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";

/** Honest notice shown wherever a feature is not yet connected to the backend. */
export function BackendNotice({ message, className }: { message: string; className?: string }) {
  const { t } = useI18n();
  return (
    <div role="status" className={cn("flex items-start gap-3 rounded-2xl border border-accent/30 bg-accent-soft/50 p-4 text-sm", className)}>
      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
      <div>
        <p className="font-semibold text-foreground">{t.backend.badge}</p>
        <p className="mt-0.5 leading-relaxed text-muted-foreground">{message}</p>
      </div>
    </div>
  );
}
