-- Image files live in private buckets; rows keep the storage path and the app
-- turns it into a short-lived signed link when reading.
ALTER TABLE public.product_images ALTER COLUMN url SET DEFAULT '';
ALTER TABLE public.brands ADD COLUMN logo_path text;
ALTER TABLE public.categories ADD COLUMN image_path text;
ALTER TABLE public.store_settings ADD COLUMN logo_path text;
ALTER TABLE public.homepage_sections ADD COLUMN image_path text;
CREATE INDEX product_images_storage_path_idx ON public.product_images (storage_path);

-- Allowed image types (by file extension)
CREATE OR REPLACE FUNCTION public.is_allowed_image(_name text)
RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT lower(coalesce(substring(_name from '\.([A-Za-z0-9]+)$'), '')) IN ('jpg', 'jpeg', 'png', 'webp', 'avif')
$$;
GRANT EXECUTE ON FUNCTION public.is_allowed_image(text) TO anon, authenticated, service_role;

-- Product images: visible only when attached to a published product
CREATE OR REPLACE FUNCTION public.is_published_product_image(_path text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.product_images pi
    JOIN public.products p ON p.id = pi.product_id
    WHERE pi.storage_path = _path AND p.status = 'published'
  )
$$;
GRANT EXECUTE ON FUNCTION public.is_published_product_image(text) TO anon, authenticated, service_role;

CREATE POLICY "Public views published product images" ON storage.objects FOR SELECT TO anon, authenticated
  USING (bucket_id = 'product-images' AND (public.is_admin() OR public.is_published_product_image(name)));

CREATE POLICY "Public views brand and store assets" ON storage.objects FOR SELECT TO anon, authenticated
  USING (bucket_id IN ('brand-images', 'store-assets'));

CREATE POLICY "Admins upload store images" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id IN ('product-images', 'brand-images', 'store-assets')
    AND public.is_admin() AND public.is_allowed_image(name));

CREATE POLICY "Admins replace store images" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id IN ('product-images', 'brand-images', 'store-assets') AND public.is_admin())
  WITH CHECK (bucket_id IN ('product-images', 'brand-images', 'store-assets')
    AND public.is_admin() AND public.is_allowed_image(name));

CREATE POLICY "Admins delete store images" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id IN ('product-images', 'brand-images', 'store-assets') AND public.is_admin());

-- Avatars: each user owns the folder named after their user id
CREATE POLICY "Users view own avatar" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'avatars' AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_admin()));

CREATE POLICY "Users upload own avatar" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text
    AND public.is_allowed_image(name));

CREATE POLICY "Users replace own avatar" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text)
  WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text
    AND public.is_allowed_image(name));

CREATE POLICY "Users delete own avatar" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);