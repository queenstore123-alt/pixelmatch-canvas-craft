const NBSP = "\u00a0";

/** Formats a TND amount with space-grouped thousands, e.g. 1299 -> "1 299 DT". */
export function formatPrice(amount: number, currency = "DT"): string {
  const rounded = Math.round(amount);
  const sign = rounded < 0 ? "-" : "";
  const grouped = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  return `${sign}${grouped}${NBSP}${currency}`;
}

/** Discount percentage (rounded) when oldPrice is higher than price, otherwise null. */
export function discountPercent(price: number, oldPrice: number | null | undefined): number | null {
  if (!oldPrice || oldPrice <= price || oldPrice <= 0) return null;
  return Math.round((1 - price / oldPrice) * 100);
}
