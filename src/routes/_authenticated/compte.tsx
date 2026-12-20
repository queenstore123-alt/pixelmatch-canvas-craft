import { OrderDetails } from "@/components/shop/OrderDetails";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { LogOut, Package, ShieldCheck } from "lucide-react";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";

import { EmptyState } from "@/components/common/EmptyState";
import { FormAlert, FormField } from "@/components/forms/AuthCard";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useFormatters } from "@/hooks/use-price";
import { useI18n } from "@/i18n";
import { supabase } from "@/integrations/supabase/client";
import { authErrorMessage, MIN_PASSWORD_LENGTH } from "@/lib/auth-helpers";
import { pageMeta } from "@/lib/seo";
import { needsFirstPassword, setOwnFirstPassword } from "@/lib/account-password";

export const Route = createFileRoute("/_authenticated/compte")({
  head: () => ({
    meta: pageMeta("Mon compte — Queen Store", "Votre espace client Queen Store.", [{ name: "robots", content: "noindex" }]),
  }),
  component: AccountPage,
});

function AccountPage() {
  const { t } = useI18n();
  const { user, isAdmin, signOut } = useAuth();
  const profile = useQuery({
    queryKey: ["my-profile", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("full_name, phone").eq("id", user!.id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const name = profile.data?.full_name || user?.email || "";

  return (
    <>
      <PageHeader title={t.account.title} subtitle={name ? t.account.hello(name) : t.account.subtitle} />
      <div className="container-page grid gap-8 py-12 md:py-16 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-8">
          <OrdersCard />
        </div>
        <div className="space-y-8">
          <ProfileCard loading={profile.isLoading} failed={profile.isError} initial={profile.data ?? null} />
          <PasswordCard />
          <div className="flex flex-wrap gap-3">
            {isAdmin && (
              <Button variant="outline" asChild>
                <Link to="/admin">
                  <ShieldCheck /> {t.account.adminLink}
                </Link>
              </Button>
            )}
            <Button variant="ghost" onClick={() => void signOut()}>
              <LogOut /> {t.account.signOut}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-3xl border bg-card p-6">
      <h2 className="mb-5 text-2xl">{title}</h2>
      {children}
    </section>
  );
}

function OrdersCard() {
  const [expanded,setExpanded]=useState<string|null>(null);
  const { t, locale } = useI18n();
  const { user } = useAuth();
  const { price } = useFormatters();
  const orders = useQuery({
    queryKey: ["my-orders", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("id, order_number, status, total, created_at")
        .eq("user_id", user?.id ?? "")
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data;
    },
  });

  return (
    <Card title={t.account.ordersTitle}>
      {orders.isLoading ? (
        <p className="text-sm text-muted-foreground">{t.account.loading}</p>
      ) : orders.isError ? (
        <FormAlert tone="error">{t.account.loadError}</FormAlert>
      ) : !orders.data?.length ? (
        <EmptyState
          icon={Package}
          title={t.account.ordersEmptyTitle}
          text={t.account.ordersEmptyText}
          compact
          action={
            <Button asChild>
              <Link to="/boutique">{t.nav.shop}</Link>
            </Button>
          }
        />
      ) : (
        <ul className="divide-y">
          {orders.data.map((o) => (
            <li key={o.id} className="py-3 text-sm">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-semibold" dir="ltr">
                  {o.order_number}
                </p>
                <p className="text-muted-foreground">
                  {new Date(o.created_at).toLocaleDateString(locale === "ar" ? "ar-TN" : "fr-TN")}
                </p>
              </div>
              <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold">{t.account.orderStatus[o.status]}</span>
              <span className="font-bold">{price(Number(o.total))}</span>
              <Button size="sm" variant="outline" onClick={()=>setExpanded(expanded===o.id?null:o.id)}>{expanded===o.id?t.commerce.orders.hide:t.commerce.orders.details}</Button></div>
              {expanded===o.id&&<OrderDetails id={o.id}/>}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function ProfileCard({
  loading,
  failed,
  initial,
}: {
  loading: boolean;
  failed: boolean;
  initial: { full_name: string | null; phone: string | null } | null;
}) {
  const { t } = useI18n();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setFullName(initial?.full_name ?? "");
    setPhone(initial?.phone ?? "");
  }, [initial]);

  const save = useMutation({
    mutationFn: async () => {
      const { error: updateError } = await supabase
        .from("profiles")
        .update({ full_name: fullName.trim() || null, phone: phone.trim() || null })
        .eq("id", user!.id);
      if (updateError) throw updateError;
    },
    onSuccess: () => {
      toast.success(t.account.profileSaved);
      void queryClient.invalidateQueries({ queryKey: ["my-profile"] });
    },
    onError: () => setError(t.auth.errors.generic),
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (fullName.trim().length > 0 && fullName.trim().length < 2) {
      setError(t.auth.errors.nameTooShort);
      return;
    }
    save.mutate();
  };

  return (
    <Card title={t.account.profileTitle}>
      {loading ? (
        <p className="text-sm text-muted-foreground">{t.account.loading}</p>
      ) : failed ? (
        <FormAlert tone="error">{t.account.loadError}</FormAlert>
      ) : (
        <form className="space-y-4" onSubmit={onSubmit} noValidate>
          {error && <FormAlert tone="error">{error}</FormAlert>}
          <FormField id="email" label={t.auth.email} value={user?.email ?? ""} disabled readOnly />
          <FormField id="fullName" label={t.auth.fullName} autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} maxLength={120} />
          <FormField id="phone" label={t.auth.phone} type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={30} />
          <Button type="submit" disabled={save.isPending}>
            {save.isPending ? t.auth.wait : t.account.save}
          </Button>
        </form>
      )}
    </Card>
  );
}

function PasswordCard() {
  const { user } = useAuth();
  const { data: verifiedUser, isPending, isError } = useQuery({
    queryKey: ["password-account", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase.auth.getUser();
      if (error) throw error;
      return data.user;
    },
  });
  const { t } = useI18n();
  if (isPending) return <p>{t.auth.wait}</p>;
  if (isError) return <FormAlert tone="error">{t.auth.errors.generic}</FormAlert>;
  return needsFirstPassword(verifiedUser) ? <FirstPasswordCard /> : <ChangePasswordCard />;
}

function FirstPasswordCard() {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (next.length < MIN_PASSWORD_LENGTH) return setError(t.auth.errors.passwordTooShort);
    if (next !== confirm) return setError(t.auth.errors.passwordMismatch);
    setBusy(true);
    try {
      await setOwnFirstPassword(supabase.auth, next);
      await queryClient.invalidateQueries({ queryKey: ["password-account"] });
      setNext("");
      setConfirm("");
      toast.success(t.account.passwordUpdated);
    } catch (setupError) {
      setError(authErrorMessage(setupError instanceof Error ? setupError : null, t));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card title={t.account.firstPasswordTitle}>
      <form className="space-y-4" onSubmit={onSubmit} noValidate>
        <p className="text-sm text-muted-foreground">{t.account.firstPasswordHint}</p>
        {error && <FormAlert tone="error">{error}</FormAlert>}
        <FormField id="firstPassword" label={t.account.newPassword} type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} hint={t.auth.passwordHint} />
        <FormField id="confirmFirstPassword" label={t.auth.confirmPassword} type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        <Button type="submit" variant="outline" disabled={busy}>
          {busy ? t.auth.wait : t.account.save}
        </Button>
      </form>
    </Card>
  );
}

function ChangePasswordCard() {
  const { t } = useI18n();
  const { user } = useAuth();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!current) return setError(t.auth.errors.required);
    if (next.length < MIN_PASSWORD_LENGTH) return setError(t.auth.errors.passwordTooShort);
    if (next !== confirm) return setError(t.auth.errors.passwordMismatch);
    if (!user?.email) return setError(t.auth.errors.generic);

    setBusy(true);
    // Confirm the current password before allowing the change.
    const check = await supabase.auth.signInWithPassword({ email: user.email, password: current });
    if (check.error) {
      setBusy(false);
      setError(t.account.wrongCurrentPassword);
      return;
    }
    const { error: updateError } = await supabase.auth.updateUser({ password: next, current_password: current });
    setBusy(false);
    if (updateError) {
      setError(authErrorMessage(updateError, t));
      return;
    }
    setCurrent("");
    setNext("");
    setConfirm("");
    toast.success(t.account.passwordUpdated);
  };

  return (
    <Card title={t.account.passwordTitle}>
      <form className="space-y-4" onSubmit={onSubmit} noValidate>
        {error && <FormAlert tone="error">{error}</FormAlert>}
        <FormField id="currentPassword" label={t.account.currentPassword} type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} />
        <FormField id="newPassword" label={t.account.newPassword} type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} hint={t.auth.passwordHint} />
        <FormField id="confirmNewPassword" label={t.auth.confirmPassword} type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        <Button type="submit" variant="outline" disabled={busy}>
          {busy ? t.auth.wait : t.account.save}
        </Button>
      </form>
    </Card>
  );
}
