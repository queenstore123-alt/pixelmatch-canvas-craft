import type { Dictionary } from "@/i18n";

type NavKey = keyof Dictionary["nav"];

export const mainNav: { to: "/boutique" | "/marques" | "/categories" | "/a-propos" | "/contact"; key: NavKey }[] = [
  { to: "/boutique", key: "shop" },
  { to: "/marques", key: "brands" },
  { to: "/categories", key: "categories" },
  { to: "/a-propos", key: "about" },
  { to: "/contact", key: "contact" },
];
