import { useQuery } from "@tanstack/react-query";

import { storeInfo as fallback, type StoreInfo } from "@/config/store";
import { useI18n } from "@/i18n";
import { storeSettingsQuery } from "@/services/products";

/** Store contact details from the database settings; empty values stay `null` ("coming soon"). */
export function useStoreInfo(): StoreInfo {
  const { locale } = useI18n();
  const { data } = useQuery(storeSettingsQuery());
  if (!data) return fallback;
  return {
    name: data.storeName || fallback.name,
    whatsappNumber: data.whatsappNumber ?? fallback.whatsappNumber,
    phone: data.phone ?? fallback.phone,
    email: data.email ?? fallback.email,
    address: data.address ?? fallback.address,
    openingHours: (locale === "ar" ? data.openingHoursAr ?? data.openingHoursFr : data.openingHoursFr) ?? fallback.openingHours,
    social: {
      instagram: data.instagramUrl ?? fallback.social.instagram,
      facebook: data.facebookUrl ?? fallback.social.facebook,
      tiktok: data.tiktokUrl ?? fallback.social.tiktok,
    },
  };
}
