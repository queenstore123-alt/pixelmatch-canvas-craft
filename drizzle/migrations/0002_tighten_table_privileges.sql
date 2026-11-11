-- Remove broad inherited privileges; re-grant only what each role needs. RLS still decides rows.
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated;

GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (full_name, phone, avatar_url, preferred_locale) ON public.profiles TO authenticated;

GRANT SELECT ON public.user_roles TO authenticated;

GRANT SELECT ON public.brands, public.categories, public.products, public.product_variants,
  public.product_images, public.store_settings, public.delivery_settings, public.homepage_sections,
  public.reviews TO anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.brands, public.categories, public.products,
  public.product_variants, public.product_images, public.discount_codes, public.orders,
  public.order_items, public.reviews, public.store_settings, public.delivery_settings,
  public.homepage_sections, public.wishlists TO authenticated;
GRANT SELECT, INSERT ON public.inventory_movements TO authenticated;
GRANT SELECT, UPDATE, DELETE ON public.contact_messages TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.notifications TO authenticated;
GRANT UPDATE (read_at) ON public.notifications TO authenticated;

GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;