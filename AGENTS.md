# QUEEN STORE — repository rules

This repository is maintained directly through GitHub and Supabase. Lovable is not part of the required runtime or development workflow.

## Architecture

- Frontend: React, TypeScript, TanStack Start, Tailwind CSS.
- Backend: the Supabase project configured through environment variables.
- Keep French and Arabic translations in `src/i18n/fr.ts` and `src/i18n/ar.ts`; use `useI18n().t`.
- Arabic must remain RTL. Prefer logical Tailwind utilities (`ms-/me-/ps-/pe-/start-/end-`) and `rtl:` variants.
- Product reads go through `src/services/products.ts` and catalog server functions so only published products are public.
- Store contact details come from `store_settings`; never invent contact information.
- Features that are not implemented end-to-end must remain clearly disabled and must not simulate successful checkout, orders, or admin actions.
- Cart and guest wishlist state may use browser storage; signed-in wishlist data must sync through Supabase.

## Supabase security

- Enforce authorization in PostgreSQL using RLS, least-privilege grants, and roles in `user_roles`.
- Route guards are UX only; all admin reads and writes must also be protected by database policies or trusted server functions.
- Never expose a service-role key or other secret to client code.
- Keep database changes reproducible in version-controlled migrations. Do not claim a schema change is deployed until it has been applied to the configured Supabase project.
- Run `bun scripts/security-check.ts` after schema changes when the required server-only environment variables are available.

## Code safety

- Do not edit generated files directly; update their source/configuration instead.
- Do not rewrite published Git history (force-push, rebase, amend, or squash already-pushed commits).
- Preserve existing customer and order data.
- Use French URL slugs and define page metadata with `pageMeta`.
