-- Queen Store: reconcile the legacy live database with the current checkout/admin contract.
-- Additive and compatibility-focused: legacy address/idempotency fields remain available.
-- Delivery configuration used by the current admin settings and quote flow.
ALTER TABLE public.store_settings
  ADD COLUMN IF NOT EXISTS delivery_enabled boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS default_delivery_fee numeric(10,3),
  ADD COLUMN IF NOT EXISTS free_delivery_threshold numeric(10,3),
  ADD COLUMN IF NOT EXISTS delivery_days_min integer,
  ADD COLUMN IF NOT EXISTS delivery_days_max integer;

ALTER TABLE public.delivery_settings
  ADD COLUMN IF NOT EXISTS zone_name_fr text,
  ADD COLUMN IF NOT EXISTS zone_name_ar text,
  ADD COLUMN IF NOT EXISTS governorates text[] NOT NULL DEFAULT ARRAY[]::text[],
  ADD COLUMN IF NOT EXISTS free_shipping_threshold numeric(10,3),
  ADD COLUMN IF NOT EXISTS estimated_days_min integer,
  ADD COLUMN IF NOT EXISTS estimated_days_max integer,
  ADD COLUMN IF NOT EXISTS sort_order integer NOT NULL DEFAULT 0;

UPDATE public.delivery_settings
SET zone_name_fr = COALESCE(zone_name_fr, governorate),
    zone_name_ar = COALESCE(zone_name_ar, governorate),
    governorates = CASE
      WHEN cardinality(governorates) = 0 AND governorate IS NOT NULL
        THEN ARRAY[governorate]
      ELSE governorates
    END,
    is_active = COALESCE(is_active, true);

ALTER TABLE public.delivery_settings
  ALTER COLUMN governorate DROP NOT NULL,
  ALTER COLUMN is_active SET DEFAULT true,
  ALTER COLUMN is_active SET NOT NULL;

-- Keep the legacy address columns while exposing the names expected by the app.
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS order_number text,
  ADD COLUMN IF NOT EXISTS address text,
  ADD COLUMN IF NOT EXISTS extra_address text,
  ADD COLUMN IF NOT EXISTS payment_method text DEFAULT 'cash_on_delivery',
  ADD COLUMN IF NOT EXISTS shipping_address text,
  ADD COLUMN IF NOT EXISTS address_extra text,
  ADD COLUMN IF NOT EXISTS request_fingerprint text,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS idempotency_key text;

ALTER TABLE public.orders
  ALTER COLUMN idempotency_key TYPE text USING idempotency_key::text;

UPDATE public.orders
SET order_number = COALESCE(
      order_number,
      'QS-' || to_char(COALESCE(created_at, now()), 'YYMMDD') || '-' || upper(substr(md5(id::text), 1, 6))
    ),
    shipping_address = COALESCE(shipping_address, address),
    address_extra = COALESCE(address_extra, extra_address),
    payment_method = COALESCE(payment_method, 'cash_on_delivery'),
    updated_at = COALESCE(updated_at, created_at, now());

ALTER TABLE public.orders
  ALTER COLUMN order_number SET DEFAULT (
    'QS-' || to_char(now(), 'YYMMDD') || '-' || upper(substr(md5(gen_random_uuid()::text), 1, 6))
  ),
  ALTER COLUMN order_number SET NOT NULL,
  ALTER COLUMN shipping_address SET NOT NULL,
  ALTER COLUMN payment_method SET DEFAULT 'cash_on_delivery';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_index i
    WHERE i.indrelid = 'public.orders'::regclass
      AND i.indisunique
      AND pg_get_indexdef(i.indexrelid) LIKE '%(order_number)%'
  ) THEN
    CREATE UNIQUE INDEX orders_order_number_uidx ON public.orders(order_number);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS orders_phone_recent_idx
  ON public.orders(customer_phone, created_at DESC);

-- Order line snapshots required by the current admin order details page.
ALTER TABLE public.order_items
  ADD COLUMN IF NOT EXISTS product_id uuid,
  ADD COLUMN IF NOT EXISTS sku text,
  ADD COLUMN IF NOT EXISTS storage_gb integer,
  ADD COLUMN IF NOT EXISTS color text,
  ADD COLUMN IF NOT EXISTS line_total numeric(10,3),
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

UPDATE public.order_items
SET line_total = COALESCE(line_total, unit_price * quantity),
    updated_at = COALESCE(updated_at, created_at, now());

ALTER TABLE public.order_items
  ALTER COLUMN line_total SET DEFAULT 0,
  ALTER COLUMN line_total SET NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.order_items'::regclass
      AND conname = 'order_items_product_id_fkey'
  ) THEN
    ALTER TABLE public.order_items
      ADD CONSTRAINT order_items_product_id_fkey
      FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE SET NULL;
  END IF;
END $$;

-- Movement metadata is retained for auditability; stock changes through one trigger.
ALTER TABLE public.inventory_movements
  ADD COLUMN IF NOT EXISTS reason text,
  ADD COLUMN IF NOT EXISTS order_id uuid,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.inventory_movements'::regclass
      AND conname = 'inventory_movements_order_id_fkey'
  ) THEN
    ALTER TABLE public.inventory_movements
      ADD CONSTRAINT inventory_movements_order_id_fkey
      FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE SET NULL;
  END IF;
END $$;

-- The current notification insert path uses type and link.
ALTER TABLE public.notifications
  ADD COLUMN IF NOT EXISTS type text,
  ADD COLUMN IF NOT EXISTS link text;

-- A movement is the single source of truth for stock adjustments and sales.
CREATE OR REPLACE FUNCTION public.apply_inventory_movement()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
  UPDATE public.product_variants
  SET stock = stock + NEW.quantity_change
  WHERE id = NEW.variant_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'variant_not_found';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS inventory_movements_apply ON public.inventory_movements;
CREATE TRIGGER inventory_movements_apply
AFTER INSERT ON public.inventory_movements
FOR EACH ROW EXECUTE FUNCTION public.apply_inventory_movement();

REVOKE ALL ON FUNCTION public.apply_inventory_movement() FROM PUBLIC, anon, authenticated;

-- Remove the newer UUID-argument overloads from migrations 0003/0004, if this
-- migration is replayed after a clean install. The live API remains text-based.
DROP FUNCTION IF EXISTS public.place_order(jsonb, jsonb, uuid);
DROP FUNCTION IF EXISTS public._place_order_impl(jsonb, jsonb, uuid);
DROP FUNCTION IF EXISTS public.quote_order(jsonb, text);
DROP FUNCTION IF EXISTS public._price_cart(jsonb, text, boolean);

-- Preserve the existing RPC argument order and names for PostgREST clients.
CREATE OR REPLACE FUNCTION public._price_cart(
  _governorate text,
  _items jsonb,
  _lock boolean DEFAULT false
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  r record;
  v_settings record;
  v_zone record;
  v_lines jsonb := '[]'::jsonb;
  v_subtotal numeric(10,3) := 0;
  v_fee numeric(10,3);
  v_threshold numeric(10,3);
  v_days_min integer;
  v_days_max integer;
  v_all_ok boolean := true;
  v_available boolean;
  v_stock integer;
BEGIN
  IF _items IS NULL OR jsonb_typeof(_items) IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'invalid_items';
  END IF;
  IF jsonb_array_length(_items) < 1 OR jsonb_array_length(_items) > 30 THEN
    RAISE EXCEPTION 'invalid_items';
  END IF;

  FOR r IN
    WITH requested AS (
      SELECT (entry->>'variant_id')::uuid AS variant_id,
             SUM((entry->>'quantity')::integer)::integer AS quantity
      FROM jsonb_array_elements(_items) AS entry
      GROUP BY 1
    )
    SELECT requested.variant_id, requested.quantity,
           variant.id AS found_id, variant.sku, variant.storage_gb,
           variant.color, variant.stock, variant.is_active,
           COALESCE(variant.price, product.price) AS unit_price,
           product.id AS product_id, product.name, product.slug, product.status
    FROM requested
    LEFT JOIN public.product_variants AS variant ON variant.id = requested.variant_id
    LEFT JOIN public.products AS product ON product.id = variant.product_id
    ORDER BY requested.variant_id
  LOOP
    IF r.quantity IS NULL OR r.quantity < 1 OR r.quantity > 10 THEN
      RAISE EXCEPTION 'invalid_quantity';
    END IF;

    v_stock := COALESCE(r.stock, 0);
    IF _lock AND r.found_id IS NOT NULL THEN
      PERFORM 1 FROM public.product_variants WHERE id = r.found_id FOR UPDATE;
      SELECT stock INTO v_stock FROM public.product_variants WHERE id = r.found_id;
    END IF;

    v_available := r.found_id IS NOT NULL
      AND COALESCE(r.is_active, false)
      AND r.status = 'published';

    IF NOT v_available OR v_stock < r.quantity THEN
      v_all_ok := false;
    END IF;

    IF v_available THEN
      v_subtotal := v_subtotal + COALESCE(r.unit_price, 0) * r.quantity;
    END IF;

    v_lines := v_lines || jsonb_build_object(
      'variant_id', r.variant_id,
      'product_id', r.product_id,
      'name', r.name,
      'slug', r.slug,
      'sku', r.sku,
      'storage_gb', r.storage_gb,
      'color', r.color,
      'quantity', r.quantity,
      'unit_price', CASE WHEN v_available THEN r.unit_price ELSE NULL END,
      'stock', CASE WHEN v_available THEN v_stock ELSE 0 END,
      'available', v_available,
      'ok', v_available AND v_stock >= r.quantity
    );
  END LOOP;

  SELECT * INTO v_settings FROM public.store_settings LIMIT 1;
  IF FOUND AND COALESCE(v_settings.delivery_enabled, false) THEN
    v_days_min := v_settings.delivery_days_min;
    v_days_max := v_settings.delivery_days_max;
    v_threshold := v_settings.free_delivery_threshold;

    IF NULLIF(_governorate, '') IS NOT NULL THEN
      SELECT * INTO v_zone
      FROM public.delivery_settings
      WHERE _governorate = ANY(COALESCE(governorates, ARRAY[]::text[]))
         OR governorate = _governorate
      ORDER BY sort_order, zone_name_fr
      LIMIT 1;

      IF FOUND THEN
        IF v_zone.is_active IS TRUE THEN
          v_fee := v_zone.fee;
          v_threshold := COALESCE(v_zone.free_shipping_threshold, v_threshold);
          v_days_min := COALESCE(v_zone.estimated_days_min, v_days_min);
          v_days_max := COALESCE(v_zone.estimated_days_max, v_days_max);
        ELSE
          v_fee := NULL;
        END IF;
      ELSE
        v_fee := v_settings.default_delivery_fee;
      END IF;
    ELSE
      v_fee := v_settings.default_delivery_fee;
    END IF;
    IF v_fee IS NOT NULL AND v_threshold IS NOT NULL AND v_subtotal >= v_threshold THEN
      v_fee := 0;
    END IF;
  END IF;

  RETURN jsonb_build_object(
    'lines', v_lines,
    'subtotal', v_subtotal,
    'all_ok', v_all_ok,
    'delivery_available', v_fee IS NOT NULL,
    'delivery_fee', v_fee,
    'free_delivery_threshold', v_threshold,
    'days_min', v_days_min,
    'days_max', v_days_max,
    'total', CASE WHEN v_fee IS NOT NULL THEN v_subtotal + v_fee ELSE NULL END
  );
END;
$$;

REVOKE ALL ON FUNCTION public._price_cart(text, jsonb, boolean) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.quote_order(
  _governorate text DEFAULT NULL,
  _items jsonb DEFAULT '[]'::jsonb
)
RETURNS jsonb
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
  SELECT public._price_cart(_governorate, _items, false);
$$;

REVOKE ALL ON FUNCTION public.quote_order(text, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.quote_order(text, jsonb) TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public._place_order_impl(
  _customer jsonb,
  _idempotency_key text,
  _items jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  v_existing public.orders%ROWTYPE;
  v_quote jsonb;
  v_line jsonb;
  v_order_id uuid;
  v_order_number text;
  v_fingerprint text;
  v_name text;
  v_phone text;
  v_email text;
  v_governorate text;
  v_city text;
  v_address text;
  v_extra text;
  v_notes text;
BEGIN
  IF _customer IS NULL OR jsonb_typeof(_customer) IS DISTINCT FROM 'object'
     OR _idempotency_key IS NULL OR length(_idempotency_key) < 8
     OR length(_idempotency_key) > 120 THEN
    RAISE EXCEPTION 'invalid_request';
  END IF;

  v_name := btrim(COALESCE(_customer->>'name', ''));
  v_phone := public.normalize_tn_phone(_customer->>'phone');
  v_email := NULLIF(lower(btrim(COALESCE(_customer->>'email', ''))), '');
  v_governorate := btrim(COALESCE(_customer->>'governorate', ''));
  v_city := btrim(COALESCE(_customer->>'city', ''));
  v_address := btrim(COALESCE(_customer->>'address', ''));
  v_extra := NULLIF(btrim(COALESCE(_customer->>'address_extra', _customer->>'extra_address', '')), '');
  v_notes := NULLIF(btrim(COALESCE(_customer->>'notes', '')), '');

  IF char_length(v_name) NOT BETWEEN 2 AND 120 THEN RAISE EXCEPTION 'invalid_name'; END IF;
  IF v_phone IS NULL THEN RAISE EXCEPTION 'invalid_phone'; END IF;
  IF v_email IS NOT NULL AND (
    char_length(v_email) > 255 OR v_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  ) THEN RAISE EXCEPTION 'invalid_email'; END IF;
  IF v_governorate <> ALL (ARRAY[
    'Tunis','Ariana','Ben Arous','Manouba','Nabeul','Zaghouan','Bizerte','Béja',
    'Jendouba','Kef','Siliana','Sousse','Monastir','Mahdia','Sfax','Kairouan',
    'Kasserine','Sidi Bouzid','Gabès','Médenine','Tataouine','Gafsa','Tozeur','Kébili'
  ]) THEN RAISE EXCEPTION 'invalid_governorate'; END IF;
  IF char_length(v_city) NOT BETWEEN 2 AND 120 THEN RAISE EXCEPTION 'invalid_city'; END IF;
  IF char_length(v_address) NOT BETWEEN 5 AND 300 THEN RAISE EXCEPTION 'invalid_address'; END IF;
  IF v_extra IS NOT NULL AND char_length(v_extra) > 300 THEN RAISE EXCEPTION 'invalid_address'; END IF;
  IF v_notes IS NOT NULL AND char_length(v_notes) > 1000 THEN RAISE EXCEPTION 'invalid_notes'; END IF;

  v_fingerprint := md5(_items::text || _customer::text);
  PERFORM pg_advisory_xact_lock(hashtextextended('queen-order:' || _idempotency_key, 0));

  SELECT * INTO v_existing
  FROM public.orders
  WHERE idempotency_key = _idempotency_key;

  IF FOUND THEN
    IF v_existing.user_id IS DISTINCT FROM auth.uid()
       OR v_existing.customer_phone <> v_phone
       OR v_existing.request_fingerprint IS DISTINCT FROM v_fingerprint THEN
      RAISE EXCEPTION 'invalid_request';
    END IF;

    RETURN jsonb_build_object(
      'order_number', v_existing.order_number,
      'total', v_existing.total,
      'subtotal', v_existing.subtotal,
      'delivery_fee', v_existing.delivery_fee,
      'days_min', NULL,
      'days_max', NULL,
      'duplicate', true
    );
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended('checkout-phone:' || v_phone, 0));
  IF (
    SELECT count(*) FROM public.orders
    WHERE customer_phone = v_phone AND created_at > now() - interval '1 hour'
  ) >= 5 THEN
    RAISE EXCEPTION 'rate_limited';
  END IF;

  v_quote := public._price_cart(v_governorate, _items, true);
  IF NOT COALESCE((v_quote->>'all_ok')::boolean, false) THEN
    RAISE EXCEPTION 'stock_unavailable';
  END IF;
  IF NOT COALESCE((v_quote->>'delivery_available')::boolean, false) THEN
    RAISE EXCEPTION 'delivery_unavailable';
  END IF;

  INSERT INTO public.orders (
    user_id, customer_name, customer_phone, customer_email,
    governorate, city, address, extra_address,
    shipping_address, address_extra, notes,
    subtotal, delivery_fee, total, payment_method,
    status, payment_status, idempotency_key, request_fingerprint
  )
  VALUES (
    auth.uid(), v_name, v_phone, v_email,
    v_governorate, v_city, v_address, v_extra,
    v_address, v_extra, v_notes,
    (v_quote->>'subtotal')::numeric,
    (v_quote->>'delivery_fee')::numeric,
    (v_quote->>'total')::numeric,
    'cash_on_delivery', 'pending', 'unpaid',
    _idempotency_key, v_fingerprint
  )
  RETURNING id, order_number INTO v_order_id, v_order_number;

  FOR v_line IN SELECT value FROM jsonb_array_elements(v_quote->'lines')
  LOOP
    INSERT INTO public.order_items (
      order_id, product_id, variant_id, product_name, sku,
      storage_gb, color, unit_price, quantity, line_total
    )
    VALUES (
      v_order_id,
      (v_line->>'product_id')::uuid,
      (v_line->>'variant_id')::uuid,
      v_line->>'name',
      v_line->>'sku',
      NULLIF(v_line->>'storage_gb', '')::integer,
      v_line->>'color',
      (v_line->>'unit_price')::numeric,
      (v_line->>'quantity')::integer,
      (v_line->>'unit_price')::numeric * (v_line->>'quantity')::integer
    );

    -- The inventory trigger applies this movement to product_variants.stock.
    INSERT INTO public.inventory_movements (
      variant_id, movement_type, quantity_change, reason, order_id, created_by
    )
    VALUES (
      (v_line->>'variant_id')::uuid,
      'sale',
      -((v_line->>'quantity')::integer),
      'Commande ' || v_order_number,
      v_order_id,
      auth.uid()
    );

    UPDATE public.products
    SET sales_count = COALESCE(sales_count, 0) + (v_line->>'quantity')::integer
    WHERE id = (v_line->>'product_id')::uuid;
  END LOOP;

  INSERT INTO public.notifications (audience, type, title, body, link)
  VALUES (
    'admin', 'new_order',
    'Nouvelle commande ' || v_order_number,
    v_name || ' — ' || v_governorate || ' — ' || (v_quote->>'total') || ' DT',
    '/admin/commandes'
  );

  IF auth.uid() IS NOT NULL THEN
    INSERT INTO public.notifications (audience, user_id, type, title, link)
    VALUES ('user', auth.uid(), 'order_placed', 'Commande ' || v_order_number || ' reçue', '/compte');
  END IF;

  RETURN jsonb_build_object(
    'order_number', v_order_number,
    'total', (v_quote->>'total')::numeric,
    'subtotal', (v_quote->>'subtotal')::numeric,
    'delivery_fee', (v_quote->>'delivery_fee')::numeric,
    'days_min', v_quote->'days_min',
    'days_max', v_quote->'days_max',
    'duplicate', false
  );
END;
$$;

REVOKE ALL ON FUNCTION public._place_order_impl(jsonb, text, jsonb) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.place_order(
  _customer jsonb,
  _idempotency_key text,
  _items jsonb
)
RETURNS jsonb
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
  SELECT public._place_order_impl(_customer, _idempotency_key, _items);
$$;

REVOKE ALL ON FUNCTION public.place_order(jsonb, text, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.place_order(jsonb, text, jsonb) TO anon, authenticated, service_role;

