# Queen Store — backend notes

- Data: 18 tables (catalog, variants, images, inventory movements, orders, wishlists, reviews, contact, notifications, store/delivery settings, homepage sections, discount codes, profiles, user_roles). Every table has RLS and minimal grants.
- Roles: `user_roles` (admin/customer). New accounts always get `customer`. Make the first admin with the trusted procedure `select public.promote_to_admin('email')` (service role only; email must be confirmed). `revoke_admin` reverses it.
- Stock changes only through `inventory_movements` (trigger updates stock, never below zero).
- Reviews: only buyers with a delivered order; always pending until an admin approves.
- Contact: `submit_contact_message` procedure, validated, 3 per email per hour, notifies admins.
- Storage: private buckets (public buckets are blocked by the workspace). Product images are served via signed links, only for published products. Avatars are private per user. Images only, size-limited.
- Security tests: `bun scripts/security-check.ts` (74 checks, cleans up after itself).
