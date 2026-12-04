-- Queen Store: align the remaining legacy catalog, admin and account tables.
-- Existing legacy columns and homepage content are preserved.
ALTER TABLE public.brands
  ADD COLUMN IF NOT EXISTS logo_path text,
  ADD COLUMN IF NOT EXISTS logo_url text,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();
UPDATE public.brands
SET sort_order=COALESCE(sort_order,0), is_active=COALESCE(is_active,true),
    updated_at=COALESCE(updated_at,created_at,now());
ALTER TABLE public.brands
  ALTER COLUMN sort_order SET DEFAULT 0,
  ALTER COLUMN sort_order SET NOT NULL,
  ALTER COLUMN is_active SET DEFAULT true,
  ALTER COLUMN is_active SET NOT NULL;

ALTER TABLE public.categories
  ADD COLUMN IF NOT EXISTS name_fr text,
  ADD COLUMN IF NOT EXISTS name_ar text,
  ADD COLUMN IF NOT EXISTS description_fr text,
  ADD COLUMN IF NOT EXISTS description_ar text,
  ADD COLUMN IF NOT EXISTS image_path text,
  ADD COLUMN IF NOT EXISTS image_url text,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();
UPDATE public.categories
SET name_fr=COALESCE(name_fr,name),
    name_ar=COALESCE(name_ar,name),
    sort_order=COALESCE(sort_order,0),
    is_active=COALESCE(is_active,true),
    updated_at=COALESCE(updated_at,created_at,now());
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='categories' AND column_name='name'
  ) THEN
    ALTER TABLE public.categories ALTER COLUMN name DROP NOT NULL;
  END IF;
END $$;
ALTER TABLE public.categories
  ALTER COLUMN name_fr SET NOT NULL,
  ALTER COLUMN name_ar SET NOT NULL,
  ALTER COLUMN sort_order SET DEFAULT 0,
  ALTER COLUMN sort_order SET NOT NULL,
  ALTER COLUMN is_active SET DEFAULT true,
  ALTER COLUMN is_active SET NOT NULL;

ALTER TABLE public.contact_messages
  ADD COLUMN IF NOT EXISTS user_id uuid,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();
UPDATE public.contact_messages
SET status=COALESCE(status,'new'::public.contact_status),
    updated_at=COALESCE(updated_at,created_at,now());
ALTER TABLE public.contact_messages
  ALTER COLUMN status SET DEFAULT 'new',
  ALTER COLUMN status SET NOT NULL;

ALTER TABLE public.delivery_settings
  ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();
UPDATE public.delivery_settings
SET zone_name_fr=COALESCE(zone_name_fr,governorate,'Zone'),
    zone_name_ar=COALESCE(zone_name_ar,governorate,'منطقة'),
    updated_at=COALESCE(updated_at,created_at,now());
ALTER TABLE public.delivery_settings
  ALTER COLUMN zone_name_fr SET NOT NULL,
  ALTER COLUMN zone_name_ar SET NOT NULL;

ALTER TABLE public.discount_codes
  ADD COLUMN IF NOT EXISTS description text,
  ADD COLUMN IF NOT EXISTS discount_type public.discount_type,
  ADD COLUMN IF NOT EXISTS min_order_amount numeric(10,3),
  ADD COLUMN IF NOT EXISTS max_uses integer,
  ADD COLUMN IF NOT EXISTS used_count integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS starts_at timestamptz,
  ADD COLUMN IF NOT EXISTS ends_at timestamptz,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();
UPDATE public.discount_codes
SET discount_type=COALESCE(discount_type,type),
    ends_at=COALESCE(ends_at,expires_at),
    used_count=COALESCE(used_count,0),
    is_active=COALESCE(is_active,true),
    updated_at=COALESCE(updated_at,created_at,now());
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='discount_codes' AND column_name='type'
  ) THEN
    ALTER TABLE public.discount_codes ALTER COLUMN type DROP NOT NULL;
  END IF;
END $$;
ALTER TABLE public.discount_codes
  ALTER COLUMN discount_type SET NOT NULL,
  ALTER COLUMN used_count SET DEFAULT 0,
  ALTER COLUMN used_count SET NOT NULL,
  ALTER COLUMN is_active SET DEFAULT true,
  ALTER COLUMN is_active SET NOT NULL;

ALTER TABLE public.homepage_sections
  ADD COLUMN IF NOT EXISTS config jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS image_path text,
  ADD COLUMN IF NOT EXISTS image_url text,
  ADD COLUMN IF NOT EXISTS link_url text,
  ADD COLUMN IF NOT EXISTS is_active boolean,
  ADD COLUMN IF NOT EXISTS subtitle_ar text,
  ADD COLUMN IF NOT EXISTS subtitle_fr text,
  ADD COLUMN IF NOT EXISTS title_ar text,
  ADD COLUMN IF NOT EXISTS title_fr text,
  ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();
UPDATE public.homepage_sections
SET config=CASE WHEN config IS NULL OR config='{}'::jsonb THEN COALESCE(content,'{}'::jsonb) ELSE config END,
    title_fr=COALESCE(title_fr,title),
    title_ar=COALESCE(title_ar,title),
    is_active=COALESCE(is_visible,is_active,true),
    sort_order=COALESCE(sort_order,0),
    updated_at=COALESCE(updated_at,created_at,now());
ALTER TABLE public.homepage_sections
  ALTER COLUMN config SET DEFAULT '{}'::jsonb,
  ALTER COLUMN config SET NOT NULL,
  ALTER COLUMN is_active SET DEFAULT true,
  ALTER COLUMN is_active SET NOT NULL,
  ALTER COLUMN sort_order SET DEFAULT 0,
  ALTER COLUMN sort_order SET NOT NULL;

ALTER TABLE public.notifications
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();
UPDATE public.notifications
SET type=COALESCE(type,'system'),
    audience=COALESCE(audience,'user'::public.notification_audience),
    updated_at=COALESCE(updated_at,created_at,now());
ALTER TABLE public.notifications
  ALTER COLUMN type SET DEFAULT 'system',
  ALTER COLUMN type SET NOT NULL,
  ALTER COLUMN audience SET DEFAULT 'user',
  ALTER COLUMN audience SET NOT NULL;

ALTER TABLE public.product_images
  ADD COLUMN IF NOT EXISTS alt_ar text,
  ADD COLUMN IF NOT EXISTS variant_id uuid,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();
UPDATE public.product_images
SET updated_at=COALESCE(updated_at,created_at,now());
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid='public.product_images'::regclass
      AND conname='product_images_variant_id_fkey'
  ) THEN
    ALTER TABLE public.product_images
      ADD CONSTRAINT product_images_variant_id_fkey
      FOREIGN KEY (variant_id) REFERENCES public.product_variants(id) ON DELETE SET NULL;
  END IF;
END $$;

ALTER TABLE public.product_variants
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();
UPDATE public.product_variants
SET is_active=COALESCE(is_active,true), updated_at=COALESCE(updated_at,created_at,now());
ALTER TABLE public.product_variants
  ALTER COLUMN is_active SET DEFAULT true,
  ALTER COLUMN is_active SET NOT NULL;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS avatar_url text,
  ADD COLUMN IF NOT EXISTS preferred_locale text NOT NULL DEFAULT 'fr',
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();
UPDATE public.profiles
SET preferred_locale=COALESCE(preferred_locale,'fr'),
    updated_at=COALESCE(updated_at,created_at,now());
ALTER TABLE public.profiles
  ALTER COLUMN preferred_locale SET DEFAULT 'fr',
  ALTER COLUMN preferred_locale SET NOT NULL;

ALTER TABLE public.reviews
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();
UPDATE public.reviews
SET status=COALESCE(status,'pending'::public.review_status),
    updated_at=COALESCE(updated_at,created_at,now());
ALTER TABLE public.reviews
  ALTER COLUMN status SET DEFAULT 'pending',
  ALTER COLUMN status SET NOT NULL;

ALTER TABLE public.store_settings
  ADD COLUMN IF NOT EXISTS currency text NOT NULL DEFAULT 'TND',
  ADD COLUMN IF NOT EXISTS singleton boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS logo_path text,
  ADD COLUMN IF NOT EXISTS logo_url text;
UPDATE public.store_settings
SET store_name=COALESCE(store_name,'QUEEN STORE'),
    currency=COALESCE(currency,'TND'),
    singleton=COALESCE(singleton,true);
ALTER TABLE public.store_settings
  ALTER COLUMN store_name SET NOT NULL,
  ALTER COLUMN currency SET DEFAULT 'TND',
  ALTER COLUMN currency SET NOT NULL,
  ALTER COLUMN singleton SET DEFAULT true,
  ALTER COLUMN singleton SET NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS store_settings_singleton_true_idx
  ON public.store_settings(singleton) WHERE singleton IS TRUE;

ALTER TABLE public.user_roles
  ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();
UPDATE public.user_roles
SET created_at=COALESCE(created_at,now()),
    updated_at=COALESCE(updated_at,created_at,now());

ALTER TABLE public.wishlists
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();
UPDATE public.wishlists
SET updated_at=COALESCE(updated_at,created_at,now());

-- Normalize nullable fields that the application treats as required.
UPDATE public.products
SET status=COALESCE(status,'draft'::public.product_status),
    specs=COALESCE(specs,'[]'::jsonb),
    is_featured=COALESCE(is_featured,false),
    is_new_arrival=COALESCE(is_new_arrival,false),
    is_best_seller=COALESCE(is_best_seller,false),
    is_on_offer=COALESCE(is_on_offer,false),
    sales_count=COALESCE(sales_count,0);
ALTER TABLE public.products
  ALTER COLUMN brand_id SET NOT NULL,
  ALTER COLUMN category_id SET NOT NULL,
  ALTER COLUMN status SET DEFAULT 'draft',
  ALTER COLUMN status SET NOT NULL,
  ALTER COLUMN specs SET DEFAULT '[]'::jsonb,
  ALTER COLUMN specs SET NOT NULL,
  ALTER COLUMN is_featured SET DEFAULT false,
  ALTER COLUMN is_featured SET NOT NULL,
  ALTER COLUMN is_new_arrival SET DEFAULT false,
  ALTER COLUMN is_new_arrival SET NOT NULL,
  ALTER COLUMN is_best_seller SET DEFAULT false,
  ALTER COLUMN is_best_seller SET NOT NULL,
  ALTER COLUMN is_on_offer SET DEFAULT false,
  ALTER COLUMN is_on_offer SET NOT NULL,
  ALTER COLUMN sales_count SET DEFAULT 0,
  ALTER COLUMN sales_count SET NOT NULL;

UPDATE public.orders
SET status=COALESCE(status,'pending'::public.order_status),
    payment_status=COALESCE(payment_status,'unpaid'::public.payment_status);
ALTER TABLE public.orders
  ALTER COLUMN status SET DEFAULT 'pending',
  ALTER COLUMN status SET NOT NULL,
  ALTER COLUMN payment_status SET DEFAULT 'unpaid',
  ALTER COLUMN payment_status SET NOT NULL;
