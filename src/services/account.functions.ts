import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

// Lets a signed-in user whose account has no password yet (e.g. created with Google)
// set their first password. Only ever touches the caller's own account, and refuses
// once an email/password identity exists (changes then require the current password).
export const setFirstPassword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { password: string }) =>
    z.object({ password: z.string().min(8).max(72) }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: found, error } = await supabaseAdmin.auth.admin.getUserById(context.userId);
    if (error || !found.user) throw new Error("not_found");
    const hasPassword =
      (found.user.identities ?? []).some((i) => i.provider === "email") ||
      found.user.app_metadata?.["password_set"] === true;
    if (hasPassword) throw new Error("password_exists");
    const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(context.userId, {
      password: data.password,
      app_metadata: { ...found.user.app_metadata, password_set: true },
    });
    if (updateError) throw new Error("update_failed");
    return { ok: true };
  });
