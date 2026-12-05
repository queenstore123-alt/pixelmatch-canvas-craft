-- Route all order status changes through one atomic, audited operation.
-- Cancelling an order restores each variant exactly once, while the order row is locked.
DROP POLICY IF EXISTS "Admins manage orders" ON public.orders;

CREATE OR REPLACE FUNCTION public.admin_update_order_status(
  _order_id uuid,
  _next_status public.order_status
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  _order public.orders%ROWTYPE;
  _item record;
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_admin() THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  SELECT * INTO _order
  FROM public.orders
  WHERE id = _order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'order_not_found';
  END IF;

  IF NOT (
    (_order.status = 'pending' AND _next_status IN ('confirmed', 'cancelled'))
    OR (_order.status = 'confirmed' AND _next_status IN ('processing', 'cancelled'))
    OR (_order.status = 'processing' AND _next_status IN ('shipped', 'cancelled'))
    OR (_order.status = 'shipped' AND _next_status = 'delivered')
  ) THEN
    RAISE EXCEPTION 'invalid_order_transition';
  END IF;

  IF _next_status = 'cancelled' THEN
    FOR _item IN
      SELECT variant_id, quantity
      FROM public.order_items
      WHERE order_id = _order.id AND variant_id IS NOT NULL
      ORDER BY variant_id
    LOOP
      INSERT INTO public.inventory_movements (
        variant_id, movement_type, quantity_change, reason, order_id, created_by
      )
      VALUES (
        _item.variant_id, 'return', _item.quantity,
        'Annulation commande ' || _order.order_number, _order.id, auth.uid()
      );
    END LOOP;
  END IF;

  UPDATE public.orders
  SET status = _next_status, updated_at = now()
  WHERE id = _order.id;

  IF _order.user_id IS NOT NULL THEN
    INSERT INTO public.notifications (audience, user_id, type, title, link)
    VALUES (
      'user', _order.user_id, 'order_status',
      'Commande ' || _order.order_number || ' : ' || _next_status::text,
      '/compte'
    );
  END IF;

  RETURN jsonb_build_object(
    'order_id', _order.id,
    'order_number', _order.order_number,
    'previous_status', _order.status,
    'status', _next_status,
    'stock_restored', (_next_status = 'cancelled')
  );
END;
$$;

REVOKE ALL ON FUNCTION public.admin_update_order_status(uuid, public.order_status) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_update_order_status(uuid, public.order_status) TO authenticated;
