import { useCallback } from "react";

import { formatStorage } from "@/config/catalog";
import { useI18n } from "@/i18n";
import { formatPrice } from "@/lib/format";

/** Locale-aware formatters for prices (TND) and storage sizes. */
export function useFormatters() {
  const { t } = useI18n();
  const price = useCallback((amount: number) => formatPrice(amount, t.common.currency), [t]);
  const storage = useCallback((gb: number) => formatStorage(gb, t.common.units), [t]);
  return { price, storage };
}
