-- Security hardening applied to the Queen Store Supabase project.
-- Keep public checkout/contact/image RPCs callable where required; restrict internal helpers.

REVOKE EXECUTE ON FUNCTION public.can_review_product(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_review_product(uuid) TO authenticated;

REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;

REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

ALTER FUNCTION public.is_allowed_image(text) SET search_path = pg_catalog, public;
ALTER FUNCTION public.normalize_tn_phone(text) SET search_path = pg_catalog, public;
