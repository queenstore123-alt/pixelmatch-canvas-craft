/** The 24 Tunisian governorates. The French name is the stored value. */
export const governorates = [
  { fr: "Tunis", ar: "تونس" }, { fr: "Ariana", ar: "أريانة" }, { fr: "Ben Arous", ar: "بن عروس" },
  { fr: "Manouba", ar: "منوبة" }, { fr: "Nabeul", ar: "نابل" }, { fr: "Zaghouan", ar: "زغوان" },
  { fr: "Bizerte", ar: "بنزرت" }, { fr: "Béja", ar: "باجة" }, { fr: "Jendouba", ar: "جندوبة" },
  { fr: "Kef", ar: "الكاف" }, { fr: "Siliana", ar: "سليانة" }, { fr: "Sousse", ar: "سوسة" },
  { fr: "Monastir", ar: "المنستير" }, { fr: "Mahdia", ar: "المهدية" }, { fr: "Sfax", ar: "صفاقس" },
  { fr: "Kairouan", ar: "القيروان" }, { fr: "Kasserine", ar: "القصرين" }, { fr: "Sidi Bouzid", ar: "سيدي بوزيد" },
  { fr: "Gabès", ar: "قابس" }, { fr: "Médenine", ar: "مدنين" }, { fr: "Tataouine", ar: "تطاوين" },
  { fr: "Gafsa", ar: "قفصة" }, { fr: "Tozeur", ar: "توزر" }, { fr: "Kébili", ar: "قبلي" },
] as const;

export type Governorate = (typeof governorates)[number]["fr"];

/** Mirrors the database rule: 8 digits starting 2–9, optional +216 / 00216 prefix. */
export function normalizeTunisianPhone(input: string): string | null {
  let d = input.replace(/\D/g, "");
  if (d.startsWith("00216")) d = d.slice(5);
  else if (d.startsWith("216") && d.length === 11) d = d.slice(3);
  return /^[2-9]\d{7}$/.test(d) ? d : null;
}
