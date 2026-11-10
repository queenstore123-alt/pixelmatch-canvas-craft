import { Link, useNavigate } from "@tanstack/react-router";
import { Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { mainNav } from "@/config/navigation";
import { useAuth } from "@/hooks/use-auth";
import { useShopState } from "@/hooks/use-cart";
import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";

import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";

function CountBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="absolute -end-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[0.6rem] font-bold text-accent-foreground">
      {count > 99 ? "99+" : count}
    </span>
  );
}

function HeaderSearch({ onDone, autoFocus }: { onDone?: () => void; autoFocus?: boolean }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [q, setQ] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    navigate({ to: "/boutique", search: q.trim() ? { q: q.trim() } : {} });
    onDone?.();
  };

  return (
    <form onSubmit={submit} role="search" className="relative w-full">
      <Search className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        autoFocus={autoFocus}
        placeholder={t.nav.searchPlaceholder}
        aria-label={t.nav.search}
        className="h-11 w-full rounded-full border border-foreground/10 bg-card ps-11 pe-4 text-sm outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20"
      />
    </form>
  );
}

export function SiteHeader() {
  const { t, dir } = useI18n();
  const { cartCount, wishlist } = useShopState();
  const { user } = useAuth();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-40">
      <div className="bg-ink text-ink-foreground">
        <p className="container-page truncate py-2 text-center text-[0.7rem] font-medium tracking-wide">
          {t.brand.announcement}
        </p>
      </div>

      <div
        className={cn(
          "border-b transition-all duration-300",
          scrolled ? "border-border bg-background/85 backdrop-blur-xl" : "border-transparent bg-background",
        )}
      >
        <div className="container-page flex h-16 items-center gap-3 md:h-20">
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label={t.nav.menu}>
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side={dir === "rtl" ? "right" : "left"} className="flex w-[85vw] max-w-sm flex-col gap-0 p-0">
              <SheetTitle className="sr-only">{t.nav.menu}</SheetTitle>
              <div className="border-b p-5">
                <Logo />
              </div>
              <div className="p-5">
                <HeaderSearch onDone={() => setMenuOpen(false)} />
              </div>
              <nav className="flex flex-col px-3" aria-label={t.nav.menu}>
                {[{ to: "/" as const, key: "home" as const }, ...mainNav].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMenuOpen(false)}
                    className="rounded-xl px-3 py-3 font-display text-2xl text-foreground transition-colors hover:bg-secondary"
                    activeProps={{ className: "text-accent" }}
                    activeOptions={{ exact: item.to === "/" }}
                  >
                    {t.nav[item.key]}
                  </Link>
                ))}
              </nav>
              <div className="mt-auto space-y-4 border-t p-5">
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" asChild>
                    <Link to={user ? "/compte" : "/connexion"} onClick={() => setMenuOpen(false)}>
                      <User /> {user ? t.nav.account : t.nav.login}
                    </Link>
                  </Button>
                  <Button variant="outline" asChild>
                    <Link to="/favoris" onClick={() => setMenuOpen(false)}>
                      <Heart /> {t.nav.wishlist}
                    </Link>
                  </Button>
                </div>
                <LanguageSwitcher variant="full" />
              </div>
            </SheetContent>
          </Sheet>

          <Logo className="me-auto lg:me-0" />

          <nav className="mx-auto hidden items-center gap-1 lg:flex" aria-label="Navigation principale">
            {mainNav.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="relative rounded-full px-4 py-2 text-sm font-medium text-foreground/75 transition-colors hover:text-foreground"
                activeProps={{ className: "text-foreground after:absolute after:inset-x-4 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-accent" }}
              >
                {t.nav[item.key]}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-0.5 sm:gap-1">
            <LanguageSwitcher className="me-1 hidden sm:inline-flex" />
            <Button
              variant="ghost"
              size="icon"
              aria-label={t.nav.search}
              aria-expanded={searchOpen}
              onClick={() => setSearchOpen((o) => !o)}
            >
              {searchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
            </Button>
            <Button variant="ghost" size="icon" asChild className="relative hidden sm:inline-flex">
              <Link to="/favoris" aria-label={t.nav.wishlist}>
                <Heart className="h-5 w-5" />
                <CountBadge count={wishlist.length} />
              </Link>
            </Button>
            <Button variant="ghost" size="icon" asChild className="relative hidden sm:inline-flex">
              <Link to={user ? "/compte" : "/connexion"} aria-label={user ? t.nav.account : t.nav.login}>
                <User className="h-5 w-5" />
                {user && <span className="absolute end-1.5 top-1.5 h-2 w-2 rounded-full bg-accent" aria-hidden="true" />}
              </Link>
            </Button>
            <Button variant="ghost" size="icon" asChild className="relative">
              <Link to="/panier" aria-label={t.nav.cart}>
                <ShoppingBag className="h-5 w-5" />
                <CountBadge count={cartCount} />
              </Link>
            </Button>
          </div>
        </div>

        {searchOpen && (
          <div className="container-page animate-fade-in pb-4">
            <div className="mx-auto max-w-2xl">
              <HeaderSearch autoFocus onDone={() => setSearchOpen(false)} />
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
