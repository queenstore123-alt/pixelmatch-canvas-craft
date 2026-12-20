import { describe, expect, it, vi } from "vitest";
import type { User } from "@supabase/supabase-js";
import { needsFirstPassword, setOwnFirstPassword } from "@/lib/account-password";

function user(providers: string[]) {
  return { id: "same-account", identities: providers.map((provider) => ({ provider })) } as User;
}

function authFixture(account: User | null, readError: Error | null = null, updateError: Error | null = null) {
  const getUser = vi.fn().mockResolvedValue({ data: { user: account }, error: readError });
  const updateUser = vi.fn().mockResolvedValue({ data: { user: user(["google", "email"]) }, error: updateError });
  return { getUser, updateUser };
}

describe("first password for an existing Google account", () => {
  it("offers setup only to a Google account without an email identity", () => {
    expect(needsFirstPassword(user(["google"]))).toBe(true);
    expect(needsFirstPassword(user(["google", "email"]))).toBe(false);
    expect(needsFirstPassword(user(["email"]))).toBe(false);
    expect(needsFirstPassword(null)).toBe(false);
  });

  it("verifies the caller then updates only their password through Auth", async () => {
    const auth = authFixture(user(["google"]));
    await setOwnFirstPassword(auth, "test-only-password");
    expect(auth.getUser).toHaveBeenCalledOnce();
    expect(auth.updateUser).toHaveBeenCalledWith({ password: "test-only-password" });
    expect(auth.getUser.mock.invocationCallOrder[0]).toBeLessThan(auth.updateUser.mock.invocationCallOrder[0]!);
  });

  it("refuses setup for an unverified session", async () => {
    const auth = authFixture(null, new Error("Unauthorized"));
    await expect(setOwnFirstPassword(auth, "test-only-password")).rejects.toThrow();
    expect(auth.updateUser).not.toHaveBeenCalled();
  });

  it("does not bypass the current-password flow for email accounts", async () => {
    const auth = authFixture(user(["google", "email"]));
    await expect(setOwnFirstPassword(auth, "test-only-password")).rejects.toThrow();
    expect(auth.updateUser).not.toHaveBeenCalled();
  });

  it("propagates Auth failures instead of simulating success", async () => {
    const auth = authFixture(user(["google"]), null, new Error("Current password required"));
    await expect(setOwnFirstPassword(auth, "test-only-password")).rejects.toThrow("Current password required");
  });
});