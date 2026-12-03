ALTER TABLE public.products
  ADD COLUMN cosmetic_condition_fr text CHECK (cosmetic_condition_fr IS NULL OR char_length(cosmetic_condition_fr) <= 1000),
  ADD COLUMN cosmetic_condition_ar text CHECK (cosmetic_condition_ar IS NULL OR char_length(cosmetic_condition_ar) <= 1000),
  ADD COLUMN battery_health integer CHECK (battery_health IS NULL OR battery_health BETWEEN 1 AND 100),
  ADD COLUMN accessories_fr text CHECK (accessories_fr IS NULL OR char_length(accessories_fr) <= 1000),
  ADD COLUMN accessories_ar text CHECK (accessories_ar IS NULL OR char_length(accessories_ar) <= 1000),
  ADD COLUMN warranty_fr text CHECK (warranty_fr IS NULL OR char_length(warranty_fr) <= 1000),
  ADD COLUMN warranty_ar text CHECK (warranty_ar IS NULL OR char_length(warranty_ar) <= 1000);

ALTER TABLE public.store_settings
  ADD COLUMN delivery_enabled boolean NOT NULL DEFAULT false,
  ADD COLUMN default_delivery_fee numeric(10,3) CHECK (default_delivery_fee IS NULL OR default_delivery_fee >= 0),
  ADD COLUMN free_delivery_threshold numeric(10,3) CHECK (free_delivery_threshold IS NULL OR free_delivery_threshold >= 0),
  ADD COLUMN delivery_days_min integer CHECK (delivery_days_min IS NULL OR delivery_days_min >= 0),
  ADD COLUMN delivery_days_max integer CHECK (delivery_days_max IS NULL OR delivery_days_max >= 0);

ALTER TABLE public.orders
  ADD COLUMN address_extra text CHECK (address_extra IS NULL OR char_length(address_extra) <= 300),
  ADD COLUMN idempotency_key uuid;
ALTER TABLE public.orders ALTER COLUMN payment_method SET DEFAULT 'cash_on_delivery';
CREATE UNIQUE INDEX orders_idempotency_key_idx ON public.orders (idempotency_key) WHERE idempotency_key IS NOT NULL;
CREATE INDEX orders_phone_recent_idx ON public.orders (customer_phone, created_at DESC);

ALTER TABLE public.order_items ADD COLUMN sku text;

UPDATE public.brands SET name = 'Google Pixel' WHERE slug = 'google';
UPDATE public.brands SET name = 'OPPO' WHERE slug = 'oppo';
INSERT INTO public.brands (slug, name, sort_order) VALUES ('redmi', 'Redmi', 4) ON CONFLICT (slug) DO NOTHING;

-- ---------------------------------------------------------------------
-- Shared pricing: trusted prices, stock and delivery from the database.
-- _lock = true locks the variant rows (used only by place_order).
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public._price_cart(_items jsonb, _governorate text, _lock boolean)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _lines jsonb := '[]'::jsonb;
  _subtotal numeric(10,3) := 0;
  _all_ok boolean := true;
  r record;
  _s record;
  _zone record;
  _fee numeric(10,3);
  _threshold numeric(10,3);
  _dmin integer; _dmax integer;
  _available boolean;
BEGIN
  IF _items IS NULL OR jsonb_typeof(_items) <> 'array' OR jsonb_array_length(_items) = 0 OR jsonb_array_length(_items) > 30 THEN
    RAISE EXCEPTION 'invalid_items';
  END IF;

  FOR r IN
    WITH req AS (
      SELECT (e->>'variant_id')::uuid AS variant_id, sum((e->>'quantity')::int) AS qty
      FROM jsonb_array_elements(_items) e
      GROUP BY 1
    )
    SELECT req.variant_id, req.qty, v.id AS vid, v.sku, v.storage_gb, v.color, v.stock, v.is_active,
           COALESCE(v.price, p.price) AS unit_price, p.id AS product_id, p.name, p.slug, p.status
    FROM req
    LEFT JOIN public.product_variants v ON v.id = req.variant_id
    LEFT JOIN public.products p ON p.id = v.product_id
    ORDER BY req.variant_id
  LOOP
    IF r.qty IS NULL OR r.qty < 1 OR r.qty > 10 THEN RAISE EXCEPTION 'invalid_quantity'; END IF;
    IF _lock AND r.vid IS NOT NULL THEN
      PERFORM 1 FROM public.product_variants WHERE id = r.vid FOR UPDATE;
      SELECT stock INTO r.stock FROM public.product_variants WHERE id = r.vid;
    END IF;
    _available := r.vid IS NOT NULL AND r.is_active AND r.status = 'published';
    IF NOT _available OR r.stock < r.qty THEN _all_ok := false; END IF;
    IF _available THEN _subtotal := _subtotal + r.unit_price * r.qty; END IF;
    _lines := _lines || jsonb_build_object(
      'variant_id', r.variant_id, 'product_id', r.product_id, 'name', r.name, 'slug', r.slug,
      'sku', r.sku, 'storage_gb', r.storage_gb, 'color', r.color, 'quantity', r.qty,
      'unit_price', CASE WHEN _available THEN r.unit_price END,
      'stock', CASE WHEN _available THEN r.stock ELSE 0 END,
      'available', _available, 'ok', _available AND r.stock >= r.qty);
  END LOOP;

  SELECT * INTO _s FROM public.store_settings LIMIT 1;
  _dmin := _s.delivery_days_min; _dmax := _s.delivery_days_max;
  _threshold := _s.free_delivery_threshold;
  _fee := NULL;
  IF _s.delivery_enabled THEN
    IF _governorate IS NOT NULL AND _governorate <> '' THEN
      SELECT * INTO _zone FROM public.delivery_settings
      WHERE is_active AND _governorate = ANY (governorates) ORDER BY sort_order LIMIT 1;
      IF FOUND THEN
        _fee := _zone.fee;
        _threshold := COALESCE(_zone.free_shipping_threshold, _threshold);
        _dmin := COALESCE(_zone.estimated_days_min, _dmin); _dmax := COALESCE(_zone.estimated_days_max, _dmax);
      END IF;
    END IF;
    _fee := COALESCE(_fee, _s.default_delivery_fee);
    IF _fee IS NOT NULL AND _threshold IS NOT NULL AND _subtotal >= _threshold THEN _fee := 0; END IF;
  END IF;

  RETURN jsonb_build_object(
    'lines', _lines, 'subtotal', _subtotal, 'all_ok', _all_ok,
    'delivery_available', _fee IS NOT NULL, 'delivery_fee', _fee,
    'free_delivery_threshold', _threshold, 'days_min', _dmin, 'days_max', _dmax,
    'total', CASE WHEN _fee IS NOT NULL THEN _subtotal + _fee END);
END;
$$;
REVOKE ALL ON FUNCTION public._price_cart(jsonb, text, boolean) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.quote_order(_items jsonb, _governorate text DEFAULT NULL)
RETURNS jsonb LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  SELECT public._price_cart(_items, _governorate, false)
$$;
REVOKE ALL ON FUNCTION public.quote_order(jsonb, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.quote_order(jsonb, text) TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.normalize_tn_phone(_phone text)
RETURNS text LANGUAGE plpgsql IMMUTABLE AS $$
DECLARE d text := regexp_replace(COALESCE(_phone, ''), '[^0-9]', '', 'g');
BEGIN
  IF d LIKE '00216%' THEN d := substr(d, 6); ELSIF d LIKE '216%' AND char_length(d) = 11 THEN d := substr(d, 4); END IF;
  IF d ~ '^[2-9][0-9]{7}$' THEN RETURN d; END IF;
  RETURN NULL;
END;
$$;

CREATE OR REPLACE FUNCTION public.place_order(_items jsonb, _customer jsonb, _idempotency_key uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _existing record;
  _q jsonb;
  _line jsonb;
  _order_id uuid;
  _order_number text;
  _name text := btrim(COALESCE(_customer->>'name', ''));
  _phone text := public.normalize_tn_phone(_customer->>'phone');
  _email text := NULLIF(lower(btrim(COALESCE(_customer->>'email', ''))), '');
  _gov text := btrim(COALESCE(_customer->>'governorate', ''));
  _city text := btrim(COALESCE(_customer->>'city', ''));
  _address text := btrim(COALESCE(_customer->>'address', ''));
  _extra text := NULLIF(btrim(COALESCE(_customer->>'address_extra', '')), '');
  _notes text := NULLIF(btrim(COALESCE(_customer->>'notes', '')), '');
BEGIN
  IF _idempotency_key IS NULL THEN RAISE EXCEPTION 'invalid_request'; END IF;
  SELECT order_number, total, user_id INTO _existing FROM public.orders WHERE idempotency_key = _idempotency_key;
  IF FOUND THEN
    IF _existing.user_id IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'invalid_request'; END IF;
    RETURN jsonb_build_object('order_number', _existing.order_number, 'total', _existing.total, 'duplicate', true);
  END IF;

  IF char_length(_name) NOT BETWEEN 2 AND 120 THEN RAISE EXCEPTION 'invalid_name'; END IF;
  IF _phone IS NULL THEN RAISE EXCEPTION 'invalid_phone'; END IF;
  IF _email IS NOT NULL AND (char_length(_email) > 255 OR _email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$') THEN RAISE EXCEPTION 'invalid_email'; END IF;
  IF _gov <> ALL (ARRAY['Tunis','Ariana','Ben Arous','Manouba','Nabeul','Zaghouan','Bizerte','Béja','Jendouba','Kef','Siliana','Sousse','Monastir','Mahdia','Sfax','Kairouan','Kasserine','Sidi Bouzid','Gabès','Médenine','Tataouine','Gafsa','Tozeur','Kébili']) THEN
    RAISE EXCEPTION 'invalid_governorate';
  END IF;
  IF char_length(_city) NOT BETWEEN 2 AND 120 THEN RAISE EXCEPTION 'invalid_city'; END IF;
  IF char_length(_address) NOT BETWEEN 5 AND 300 THEN RAISE EXCEPTION 'invalid_address'; END IF;
  IF _extra IS NOT NULL AND char_length(_extra) > 300 THEN RAISE EXCEPTION 'invalid_address'; END IF;
  IF _notes IS NOT NULL AND char_length(_notes) > 1000 THEN RAISE EXCEPTION 'invalid_notes'; END IF;

  IF (SELECT count(*) FROM public.orders WHERE customer_phone = _phone AND created_at > now() - interval '1 hour') >= 5 THEN
    RAISE EXCEPTION 'rate_limited';
  END IF;

  _q := public._price_cart(_items, _gov, true);
  IF NOT (_q->>'all_ok')::boolean THEN RAISE EXCEPTION 'stock_unavailable'; END IF;
  IF NOT (_q->>'delivery_available')::boolean THEN RAISE EXCEPTION 'delivery_unavailable'; END IF;

  INSERT INTO public.orders (user_id, customer_name, customer_phone, customer_email, shipping_address, address_extra,
    city, governorate, notes, subtotal, delivery_fee, total, payment_method, idempotency_key)
  VALUES (auth.uid(), _name, _phone, _email, _address, _extra, _city, _gov, _notes,
    (_q->>'subtotal')::numeric, (_q->>'delivery_fee')::numeric, (_q->>'total')::numeric, 'cash_on_delivery', _idempotency_key)
  RETURNING id, order_number INTO _order_id, _order_number;

  FOR _line IN SELECT * FROM jsonb_array_elements(_q->'lines') LOOP
    INSERT INTO public.order_items (order_id, product_id, variant_id, product_name, sku, storage_gb, color, unit_price, quantity, line_total)
    VALUES (_order_id, (_line->>'product_id')::uuid, (_line->>'variant_id')::uuid, _line->>'name', _line->>'sku',
      (_line->>'storage_gb')::int, _line->>'color', (_line->>'unit_price')::numeric, (_line->>'quantity')::int,
      (_line->>'unit_price')::numeric * (_line->>'quantity')::int);
    INSERT INTO public.inventory_movements (variant_id, movement_type, quantity_change, reason, order_id, created_by)
    VALUES ((_line->>'variant_id')::uuid, 'sale', -((_line->>'quantity')::int), 'Commande ' || _order_number, _order_id, auth.uid());
    UPDATE public.products SET sales_count = sales_count + (_line->>'quantity')::int WHERE id = (_line->>'product_id')::uuid;
  END LOOP;

  INSERT INTO public.notifications (audience, type, title, body, link)
  VALUES ('admin', 'new_order', 'Nouvelle commande ' || _order_number, _name || ' — ' || _gov || ' — ' || (_q->>'total') || ' DT', '/admin/commandes');
  IF auth.uid() IS NOT NULL THEN
    INSERT INTO public.notifications (audience, user_id, type, title, link)
    VALUES ('user', auth.uid(), 'order_placed', 'Commande ' || _order_number || ' reçue', '/compte');
  END IF;

  RETURN jsonb_build_object('order_number', _order_number, 'total', (_q->>'total')::numeric,
    'subtotal', (_q->>'subtotal')::numeric, 'delivery_fee', (_q->>'delivery_fee')::numeric,
    'days_min', _q->'days_min', 'days_max', _q->'days_max', 'lines', _q->'lines', 'duplicate', false);
EXCEPTION WHEN unique_violation THEN
  SELECT order_number, total INTO _existing FROM public.orders WHERE idempotency_key = _idempotency_key;
  IF FOUND THEN RETURN jsonb_build_object('order_number', _existing.order_number, 'total', _existing.total, 'duplicate', true); END IF;
  RAISE;
END;
$$;
REVOKE ALL ON FUNCTION public.place_order(jsonb, jsonb, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.place_order(jsonb, jsonb, uuid) TO anon, authenticated, service_role;