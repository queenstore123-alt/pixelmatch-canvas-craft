-- =====================================================================
-- Queen Store — Phase 2 core schema
-- =====================================================================

-- ---------- Enums ----------
CREATE TYPE public.app_role AS ENUM ('admin', 'customer');
CREATE TYPE public.product_condition AS ENUM ('like_new', 'excellent', 'good', 'fair');
CREATE TYPE public.product_status AS ENUM ('draft', 'published', 'archived');
CREATE TYPE public.order_status AS ENUM ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded');
CREATE TYPE public.payment_status AS ENUM ('unpaid', 'paid', 'refunded');
CREATE TYPE public.inventory_movement_type AS ENUM ('restock', 'sale', 'return', 'adjustment');
CREATE TYPE public.discount_type AS ENUM ('percentage', 'fixed');
CREATE TYPE public.review_status AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE public.contact_status AS ENUM ('new', 'read', 'archived');
CREATE TYPE public.notification_audience AS ENUM ('user', 'admin');

-- ---------- Shared trigger: updated_at ----------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- =====================================================================
-- Profiles & roles
-- =====================================================================
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text CHECK (full_name IS NULL OR char_length(full_name) <= 120),
  phone text CHECK (phone IS NULL OR char_length(phone) <= 30),
  avatar_url text,
  preferred_locale text NOT NULL DEFAULT 'fr' CHECK (preferred_locale IN ('fr', 'ar')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
CREATE INDEX user_roles_user_id_idx ON public.user_roles (user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT auth.uid() IS NOT NULL AND public.has_role(auth.uid(), 'admin')
$$;

-- =====================================================================
-- Catalog
-- =====================================================================
CREATE TABLE public.brands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 80),
  logo_url text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name_fr text NOT NULL,
  name_ar text NOT NULL,
  description_fr text,
  description_ar text,
  image_url text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 160),
  brand_id uuid NOT NULL REFERENCES public.brands(id) ON DELETE RESTRICT,
  category_id uuid NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  condition public.product_condition NOT NULL,
  status public.product_status NOT NULL DEFAULT 'draft',
  -- Prices in Tunisian Dinar (3 decimals = millimes)
  price numeric(10,3) NOT NULL CHECK (price >= 0),
  compare_at_price numeric(10,3) CHECK (compare_at_price IS NULL OR compare_at_price > price),
  description_fr text,
  description_ar text,
  specs jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(specs) = 'array'),
  is_featured boolean NOT NULL DEFAULT false,
  is_new_arrival boolean NOT NULL DEFAULT false,
  is_best_seller boolean NOT NULL DEFAULT false,
  is_on_offer boolean NOT NULL DEFAULT false,
  sales_count integer NOT NULL DEFAULT 0 CHECK (sales_count >= 0),
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX products_brand_id_idx ON public.products (brand_id);
CREATE INDEX products_category_id_idx ON public.products (category_id);
CREATE INDEX products_status_published_idx ON public.products (status, published_at DESC);

CREATE TABLE public.product_variants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  sku text UNIQUE,
  storage_gb integer CHECK (storage_gb IS NULL OR storage_gb > 0),
  color text,
  price numeric(10,3) CHECK (price IS NULL OR price >= 0),
  stock integer NOT NULL DEFAULT 0 CHECK (stock >= 0),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX product_variants_unique_option_idx
  ON public.product_variants (product_id, COALESCE(storage_gb, 0), COALESCE(color, ''));
CREATE INDEX product_variants_product_id_idx ON public.product_variants (product_id);

CREATE TABLE public.product_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  variant_id uuid REFERENCES public.product_variants(id) ON DELETE SET NULL,
  storage_path text,
  url text NOT NULL,
  alt_fr text,
  alt_ar text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX product_images_product_id_idx ON public.product_images (product_id, sort_order);

-- =====================================================================
-- Discounts, orders, inventory
-- =====================================================================
CREATE TABLE public.discount_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL CHECK (code ~ '^[A-Z0-9_-]{3,32}$'),
  description text,
  discount_type public.discount_type NOT NULL,
  value numeric(10,3) NOT NULL CHECK (value > 0),
  min_order_amount numeric(10,3) CHECK (min_order_amount IS NULL OR min_order_amount >= 0),
  max_uses integer CHECK (max_uses IS NULL OR max_uses > 0),
  used_count integer NOT NULL DEFAULT 0 CHECK (used_count >= 0),
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (discount_type <> 'percentage' OR value <= 100),
  CHECK (ends_at IS NULL OR starts_at IS NULL OR ends_at > starts_at)
);
CREATE UNIQUE INDEX discount_codes_code_idx ON public.discount_codes (code);

CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text NOT NULL UNIQUE
    DEFAULT ('QS-' || to_char(now(), 'YYMMDD') || '-' || upper(substr(md5(gen_random_uuid()::text), 1, 6))),
  user_id uuid,
  status public.order_status NOT NULL DEFAULT 'pending',
  payment_status public.payment_status NOT NULL DEFAULT 'unpaid',
  payment_method text,
  customer_name text NOT NULL,
  customer_phone text NOT NULL,
  customer_email text,
  shipping_address text NOT NULL,
  city text NOT NULL,
  governorate text NOT NULL,
  postal_code text,
  notes text,
  subtotal numeric(10,3) NOT NULL CHECK (subtotal >= 0),
  discount_amount numeric(10,3) NOT NULL DEFAULT 0 CHECK (discount_amount >= 0),
  delivery_fee numeric(10,3) NOT NULL DEFAULT 0 CHECK (delivery_fee >= 0),
  total numeric(10,3) NOT NULL CHECK (total >= 0),
  discount_code_id uuid REFERENCES public.discount_codes(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX orders_user_id_idx ON public.orders (user_id, created_at DESC);
CREATE INDEX orders_status_idx ON public.orders (status, created_at DESC);

CREATE TABLE public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  variant_id uuid REFERENCES public.product_variants(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  storage_gb integer,
  color text,
  unit_price numeric(10,3) NOT NULL CHECK (unit_price >= 0),
  quantity integer NOT NULL CHECK (quantity > 0),
  line_total numeric(10,3) NOT NULL CHECK (line_total >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX order_items_order_id_idx ON public.order_items (order_id);
CREATE INDEX order_items_product_id_idx ON public.order_items (product_id);

CREATE TABLE public.inventory_movements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  variant_id uuid NOT NULL REFERENCES public.product_variants(id) ON DELETE CASCADE,
  movement_type public.inventory_movement_type NOT NULL,
  quantity_change integer NOT NULL CHECK (quantity_change <> 0),
  reason text,
  order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX inventory_movements_variant_idx ON public.inventory_movements (variant_id, created_at DESC);

-- Stock only changes through recorded movements.
CREATE OR REPLACE FUNCTION public.apply_inventory_movement()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.product_variants SET stock = stock + NEW.quantity_change WHERE id = NEW.variant_id;
  RETURN NEW;
END;
$$;
CREATE TRIGGER inventory_movements_apply AFTER INSERT ON public.inventory_movements
  FOR EACH ROW EXECUTE FUNCTION public.apply_inventory_movement();

-- =====================================================================
-- Customer engagement
-- =====================================================================
CREATE TABLE public.wishlists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, product_id)
);
CREATE INDEX wishlists_user_id_idx ON public.wishlists (user_id);

CREATE TABLE public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  author_name text NOT NULL DEFAULT 'Client',
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text NOT NULL CHECK (char_length(comment) BETWEEN 3 AND 2000),
  status public.review_status NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (product_id, user_id)
);
CREATE INDEX reviews_product_status_idx ON public.reviews (product_id, status, created_at DESC);

-- A customer may review a product only after a delivered order containing it.
CREATE OR REPLACE FUNCTION public.can_review_product(_product_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT auth.uid() IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.orders o
    JOIN public.order_items oi ON oi.order_id = o.id
    WHERE o.user_id = auth.uid() AND o.status = 'delivered' AND oi.product_id = _product_id
  ) AND NOT EXISTS (
    SELECT 1 FROM public.reviews r WHERE r.product_id = _product_id AND r.user_id = auth.uid()
  )
$$;

-- Reviewer display name is copied from the profile (first name + initial), never typed freely.
CREATE OR REPLACE FUNCTION public.set_review_author()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _name text;
BEGIN
  SELECT full_name INTO _name FROM public.profiles WHERE id = NEW.user_id;
  IF _name IS NULL OR btrim(_name) = '' THEN
    NEW.author_name := 'Client';
  ELSE
    NEW.author_name := split_part(btrim(_name), ' ', 1)
      || CASE WHEN split_part(btrim(_name), ' ', 2) <> '' THEN ' ' || left(split_part(btrim(_name), ' ', 2), 1) || '.' ELSE '' END;
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER reviews_set_author BEFORE INSERT ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.set_review_author();

CREATE TABLE public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  name text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 120),
  email text NOT NULL CHECK (char_length(email) <= 255 AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text CHECK (phone IS NULL OR char_length(phone) <= 30),
  subject text CHECK (subject IS NULL OR char_length(subject) <= 160),
  message text NOT NULL CHECK (char_length(message) BETWEEN 10 AND 4000),
  status public.contact_status NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX contact_messages_status_idx ON public.contact_messages (status, created_at DESC);
CREATE INDEX contact_messages_email_idx ON public.contact_messages (lower(email), created_at DESC);

CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  audience public.notification_audience NOT NULL DEFAULT 'user',
  user_id uuid,
  type text NOT NULL,
  title text NOT NULL,
  body text,
  link text,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((audience = 'user' AND user_id IS NOT NULL) OR (audience = 'admin'))
);
CREATE INDEX notifications_user_idx ON public.notifications (user_id, read_at, created_at DESC);
CREATE INDEX notifications_audience_idx ON public.notifications (audience, created_at DESC);

-- =====================================================================
-- Store configuration
-- =====================================================================
CREATE TABLE public.store_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  singleton boolean NOT NULL DEFAULT true UNIQUE CHECK (singleton),
  store_name text NOT NULL DEFAULT 'Queen Store',
  logo_url text,
  whatsapp_number text CHECK (whatsapp_number IS NULL OR whatsapp_number ~ '^[0-9]{8,15}$'),
  phone text,
  email text,
  address text,
  opening_hours_fr text,
  opening_hours_ar text,
  instagram_url text,
  facebook_url text,
  tiktok_url text,
  currency text NOT NULL DEFAULT 'TND',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.delivery_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  zone_name_fr text NOT NULL,
  zone_name_ar text NOT NULL,
  governorates text[] NOT NULL DEFAULT '{}',
  fee numeric(10,3) NOT NULL DEFAULT 0 CHECK (fee >= 0),
  free_shipping_threshold numeric(10,3) CHECK (free_shipping_threshold IS NULL OR free_shipping_threshold >= 0),
  estimated_days_min integer CHECK (estimated_days_min IS NULL OR estimated_days_min >= 0),
  estimated_days_max integer CHECK (estimated_days_max IS NULL OR estimated_days_max >= 0),
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.homepage_sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section_key text NOT NULL UNIQUE CHECK (section_key ~ '^[a-z0-9_]+$'),
  title_fr text,
  title_ar text,
  subtitle_fr text,
  subtitle_ar text,
  image_url text,
  link_url text,
  config jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- =====================================================================
-- updated_at triggers
-- =====================================================================
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['profiles','user_roles','brands','categories','products','product_variants',
    'product_images','discount_codes','orders','order_items','inventory_movements','wishlists','reviews',
    'contact_messages','notifications','store_settings','delivery_settings','homepage_sections']
  LOOP
    EXECUTE format('CREATE TRIGGER %I BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at()',
      t || '_set_updated_at', t);
  END LOOP;
END;
$$;

-- =====================================================================
-- Signup: profile + CUSTOMER role (never admin)
-- =====================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, phone)
  VALUES (
    NEW.id,
    NULLIF(left(btrim(COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name', '')), 120), ''),
    NULLIF(left(btrim(COALESCE(NEW.raw_user_meta_data ->> 'phone', '')), 30), '')
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'customer')
  ON CONFLICT (user_id, role) DO NOTHING;
  RETURN NEW;
END;
$$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =====================================================================
-- Trusted admin procedures (NOT callable from the app)
-- =====================================================================
CREATE OR REPLACE FUNCTION public.promote_to_admin(_email text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid; _confirmed timestamptz;
BEGIN
  SELECT id, email_confirmed_at INTO _uid, _confirmed FROM auth.users WHERE lower(email) = lower(btrim(_email));
  IF _uid IS NULL THEN RAISE EXCEPTION 'No account found for %', _email; END IF;
  IF _confirmed IS NULL THEN RAISE EXCEPTION 'Account % has not confirmed its email yet', _email; END IF;
  INSERT INTO public.user_roles (user_id, role) VALUES (_uid, 'admin') ON CONFLICT (user_id, role) DO NOTHING;
  RETURN _uid;
END;
$$;

CREATE OR REPLACE FUNCTION public.revoke_admin(_email text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid;
BEGIN
  SELECT id INTO _uid FROM auth.users WHERE lower(email) = lower(btrim(_email));
  IF _uid IS NULL THEN RAISE EXCEPTION 'No account found for %', _email; END IF;
  DELETE FROM public.user_roles WHERE user_id = _uid AND role = 'admin';
  RETURN _uid;
END;
$$;

REVOKE ALL ON FUNCTION public.promote_to_admin(text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.revoke_admin(text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.apply_inventory_movement() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.set_review_author() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.promote_to_admin(text) TO service_role;
GRANT EXECUTE ON FUNCTION public.revoke_admin(text) TO service_role;

-- Functions used inside RLS policies / by the app
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.can_review_product(uuid) TO authenticated, service_role;

-- =====================================================================
-- Contact form: validated, rate-limited submission
-- =====================================================================
CREATE OR REPLACE FUNCTION public.notify_admins_contact_message()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.notifications (audience, type, title, body, link)
  VALUES ('admin', 'contact_message', 'Nouveau message de ' || NEW.name, left(NEW.message, 200), '/admin');
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.notify_admins_contact_message() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER contact_messages_notify AFTER INSERT ON public.contact_messages
  FOR EACH ROW EXECUTE FUNCTION public.notify_admins_contact_message();

CREATE OR REPLACE FUNCTION public.submit_contact_message(
  _name text, _email text, _message text, _phone text DEFAULT NULL, _subject text DEFAULT NULL
)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _id uuid; _recent integer;
BEGIN
  _name := btrim(COALESCE(_name, ''));
  _email := lower(btrim(COALESCE(_email, '')));
  _message := btrim(COALESCE(_message, ''));
  _phone := NULLIF(btrim(COALESCE(_phone, '')), '');
  _subject := NULLIF(btrim(COALESCE(_subject, '')), '');

  IF char_length(_name) NOT BETWEEN 2 AND 120 THEN RAISE EXCEPTION 'invalid_name'; END IF;
  IF char_length(_email) > 255 OR _email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN RAISE EXCEPTION 'invalid_email'; END IF;
  IF char_length(_message) NOT BETWEEN 10 AND 4000 THEN RAISE EXCEPTION 'invalid_message'; END IF;
  IF _phone IS NOT NULL AND char_length(_phone) > 30 THEN RAISE EXCEPTION 'invalid_phone'; END IF;
  IF _subject IS NOT NULL AND char_length(_subject) > 160 THEN RAISE EXCEPTION 'invalid_subject'; END IF;

  SELECT count(*) INTO _recent FROM public.contact_messages
  WHERE lower(email) = _email AND created_at > now() - interval '1 hour';
  IF _recent >= 3 THEN RAISE EXCEPTION 'rate_limited'; END IF;

  INSERT INTO public.contact_messages (user_id, name, email, phone, subject, message)
  VALUES (auth.uid(), _name, _email, _phone, _subject, _message)
  RETURNING id INTO _id;
  RETURN _id;
END;
$$;
REVOKE ALL ON FUNCTION public.submit_contact_message(text, text, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_contact_message(text, text, text, text, text) TO anon, authenticated, service_role;

-- =====================================================================
-- GRANTS (Data API access; RLS below decides which rows)
-- =====================================================================
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (full_name, phone, avatar_url, preferred_locale) ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;

GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;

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

GRANT ALL ON public.brands, public.categories, public.products, public.product_variants,
  public.product_images, public.discount_codes, public.orders, public.order_items,
  public.inventory_movements, public.wishlists, public.reviews, public.contact_messages,
  public.notifications, public.store_settings, public.delivery_settings, public.homepage_sections
  TO service_role;

-- =====================================================================
-- ROW LEVEL SECURITY
-- =====================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discount_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homepage_sections ENABLE ROW LEVEL SECURITY;

-- profiles
CREATE POLICY "Users read own profile" ON public.profiles FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.is_admin());
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE TO authenticated
  USING (id = auth.uid()) WITH CHECK (id = auth.uid());

-- user_roles: read-only for the app; no INSERT/UPDATE/DELETE policy or grant exists
CREATE POLICY "Users read own roles" ON public.user_roles FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_admin());

-- Public catalog
CREATE POLICY "Public reads active brands" ON public.brands FOR SELECT TO anon, authenticated
  USING (is_active OR public.is_admin());
CREATE POLICY "Admins manage brands" ON public.brands FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public reads active categories" ON public.categories FOR SELECT TO anon, authenticated
  USING (is_active OR public.is_admin());
CREATE POLICY "Admins manage categories" ON public.categories FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public reads published products" ON public.products FOR SELECT TO anon, authenticated
  USING (status = 'published' OR public.is_admin());
CREATE POLICY "Admins manage products" ON public.products FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public reads variants of published products" ON public.product_variants FOR SELECT TO anon, authenticated
  USING (
    public.is_admin() OR (is_active AND EXISTS (
      SELECT 1 FROM public.products p WHERE p.id = product_id AND p.status = 'published'))
  );
CREATE POLICY "Admins manage variants" ON public.product_variants FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public reads images of published products" ON public.product_images FOR SELECT TO anon, authenticated
  USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.products p WHERE p.id = product_id AND p.status = 'published')
  );
CREATE POLICY "Admins manage product images" ON public.product_images FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Admin-only resources
CREATE POLICY "Admins manage discount codes" ON public.discount_codes FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admins read inventory movements" ON public.inventory_movements FOR SELECT TO authenticated
  USING (public.is_admin());
CREATE POLICY "Admins record inventory movements" ON public.inventory_movements FOR INSERT TO authenticated
  WITH CHECK (public.is_admin() AND created_by = auth.uid());

-- Orders: customers read their own; only admins write
CREATE POLICY "Customers read own orders" ON public.orders FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_admin());
CREATE POLICY "Admins manage orders" ON public.orders FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Customers read own order items" ON public.order_items FOR SELECT TO authenticated
  USING (public.is_admin() OR EXISTS (
    SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.user_id = auth.uid()));
CREATE POLICY "Admins manage order items" ON public.order_items FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Wishlists: owner only
CREATE POLICY "Users read own wishlist" ON public.wishlists FOR SELECT TO authenticated
  USING (user_id = auth.uid());
CREATE POLICY "Users add to own wishlist" ON public.wishlists FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users remove from own wishlist" ON public.wishlists FOR DELETE TO authenticated
  USING (user_id = auth.uid());

-- Reviews
CREATE POLICY "Public reads approved reviews" ON public.reviews FOR SELECT TO anon, authenticated
  USING (status = 'approved' OR user_id = auth.uid() OR public.is_admin());
CREATE POLICY "Eligible customers submit reviews" ON public.reviews FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() AND status = 'pending' AND public.can_review_product(product_id));
CREATE POLICY "Customers delete own reviews" ON public.reviews FOR DELETE TO authenticated
  USING (user_id = auth.uid() OR public.is_admin());
CREATE POLICY "Admins moderate reviews" ON public.reviews FOR UPDATE TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Contact messages: inserted only through submit_contact_message(); admins read/manage
CREATE POLICY "Admins read contact messages" ON public.contact_messages FOR SELECT TO authenticated
  USING (public.is_admin());
CREATE POLICY "Admins update contact messages" ON public.contact_messages FOR UPDATE TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admins delete contact messages" ON public.contact_messages FOR DELETE TO authenticated
  USING (public.is_admin());

-- Notifications
CREATE POLICY "Recipients read notifications" ON public.notifications FOR SELECT TO authenticated
  USING ((audience = 'user' AND user_id = auth.uid()) OR (audience = 'admin' AND public.is_admin()));
CREATE POLICY "Recipients mark notifications read" ON public.notifications FOR UPDATE TO authenticated
  USING ((audience = 'user' AND user_id = auth.uid()) OR (audience = 'admin' AND public.is_admin()))
  WITH CHECK ((audience = 'user' AND user_id = auth.uid()) OR (audience = 'admin' AND public.is_admin()));
CREATE POLICY "Admins create notifications" ON public.notifications FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());
CREATE POLICY "Admins delete notifications" ON public.notifications FOR DELETE TO authenticated
  USING (public.is_admin());

-- Store configuration: public read, admin write
CREATE POLICY "Public reads store settings" ON public.store_settings FOR SELECT TO anon, authenticated
  USING (true);
CREATE POLICY "Admins update store settings" ON public.store_settings FOR UPDATE TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public reads active delivery zones" ON public.delivery_settings FOR SELECT TO anon, authenticated
  USING (is_active OR public.is_admin());
CREATE POLICY "Admins manage delivery zones" ON public.delivery_settings FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public reads active homepage sections" ON public.homepage_sections FOR SELECT TO anon, authenticated
  USING (is_active OR public.is_admin());
CREATE POLICY "Admins manage homepage sections" ON public.homepage_sections FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

-- =====================================================================
-- Seed: taxonomy already shown on the site + empty store settings row
-- (no contact details, inventory, prices or delivery fees are invented)
-- =====================================================================
INSERT INTO public.store_settings (store_name) VALUES ('Queen Store');

INSERT INTO public.brands (slug, name, sort_order) VALUES
  ('apple', 'Apple', 1), ('samsung', 'Samsung', 2), ('xiaomi', 'Xiaomi', 3), ('oppo', 'Oppo', 4),
  ('huawei', 'Huawei', 5), ('realme', 'Realme', 6), ('google', 'Google', 7), ('oneplus', 'OnePlus', 8);

INSERT INTO public.categories (slug, name_fr, name_ar, description_fr, description_ar, sort_order) VALUES
  ('refurbished', 'Reconditionnés', 'مجدّدة', 'Remis en état et contrôlés.', 'أُعيد تأهيلها وفُحصت.', 1),
  ('used', 'Occasion', 'مستعملة', 'Appareils de seconde main.', 'أجهزة يد ثانية.', 2),
  ('like-new', 'Comme neufs', 'كالجديدة', 'Quasiment aucune trace d''usage.', 'شبه خالية من آثار الاستعمال.', 3),
  ('premium', 'Haut de gamme', 'الفئة الراقية', 'Les modèles phares des marques.', 'الطرازات الرائدة للعلامات.', 4),
  ('budget', 'Petit budget', 'ميزانية محدودة', 'Le meilleur rapport qualité-prix.', 'أفضل قيمة مقابل السعر.', 5);