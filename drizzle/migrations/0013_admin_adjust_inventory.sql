-- Admin-only inventory adjustments. Keep RLS enabled and write movements through a checked RPC.
DROP POLICY IF EXISTS "Admins read inventory movements" ON public.inventory_movements;
CREATE POLICY "Admins read inventory movements"
  ON public.inventory_movements
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE OR REPLACE FUNCTION public.admin_adjust_inventory(
  _variant_id uuid,
  _quantity integer,
  _reason text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  _stock integer;
  _clean_reason text := NULLIF(btrim(COALESCE(_reason, '')), '');
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_admin() THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;
  IF _variant_id IS NULL OR _quantity IS NULL OR _quantity = 0 OR abs(_quantity) > 10000 THEN
    RAISE EXCEPTION 'invalid_adjustment' USING ERRCODE = '22023';
  END IF;
  IF _clean_reason IS NOT NULL AND char_length(_clean_reason) > 250 THEN
    RAISE EXCEPTION 'invalid_reason' USING ERRCODE = '22023';
  END IF;

  PERFORM 1 FROM public.product_variants WHERE id = _variant_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'variant_not_found' USING ERRCODE = 'P0002';
  END IF;

  INSERT INTO public.inventory_movements (
    variant_id, movement_type, quantity_change, reason, created_by
  ) VALUES (
    _variant_id, 'adjustment', _quantity,
    COALESCE(_clean_reason, 'Ajustement manuel depuis le panneau administrateur'),
    auth.uid()
  );

  SELECT stock INTO _stock FROM public.product_variants WHERE id = _variant_id;
  RETURN jsonb_build_object('variant_id', _variant_id, 'stock', _stock, 'quantity_change', _quantity);
END;
$$;

REVOKE ALL ON FUNCTION public.admin_adjust_inventory(uuid, integer, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_adjust_inventory(uuid, integer, text) TO authenticated;
