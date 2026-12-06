import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { supabase } from "@/integrations/supabase/client";
import { AdminNav } from "@/components/admin/AdminNav";

// Admin area: hidden from non-admins here, and every admin read/write is
// independently checked by the database's row-level security.
export const Route = createFileRoute("/_authenticated/_admin")({
  beforeLoad: async () => {
    const { data, error } = await supabase.rpc("is_admin");
    if (error || data !== true) throw redirect({ to: "/compte" });
  },
  component: () => <><AdminNav /><Outlet /></>,
});
