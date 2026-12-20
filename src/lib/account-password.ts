import type { SupabaseClient, User } from "@supabase/supabase-js";

export function needsFirstPassword(user: Pick<User, "identities"> | null): boolean {
  return !!user && !!user.identities?.some((identity) => identity.provider === "google") &&
    !user.identities.some((identity) => identity.provider === "email");
}

/** Auth owns credential checks: never bypass them with a privileged client. */
export async function setOwnFirstPassword(
  auth: Pick<SupabaseClient["auth"], "getUser" | "updateUser">,
  password: string,
) {
  const { data, error } = await auth.getUser();
  if (error || !needsFirstPassword(data.user)) throw new Error("password_setup_unavailable");
  const result = await auth.updateUser({ password });
  if (result.error) throw result.error;
  return result.data.user;
}