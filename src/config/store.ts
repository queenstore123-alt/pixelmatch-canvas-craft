/**
 * Public store information.
 *
 * Values are intentionally `null` until the real business details are provided.
 * The UI shows an honest "not yet available" state for any missing value.
 * In a later phase these values will be managed from the admin dashboard.
 */
export interface StoreInfo {
  name: string;
  whatsappNumber: string | null; // international format, digits only, e.g. "216XXXXXXXX"
  phone: string | null;
  email: string | null;
  address: string | null;
  openingHours: string | null;
  social: {
    instagram: string | null;
    facebook: string | null;
    tiktok: string | null;
  };
}

export const storeInfo: StoreInfo = {
  name: "Queen Store",
  whatsappNumber: null,
  phone: null,
  email: null,
  address: null,
  openingHours: null,
  social: {
    instagram: null,
    facebook: null,
    tiktok: null,
  },
};

export function whatsappLink(number: string | null, message?: string): string | null {
  if (!number) return null;
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${number}${text}`;
}
