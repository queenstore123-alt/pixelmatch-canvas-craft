ALTER FUNCTION public.place_order(jsonb,jsonb,uuid) RENAME TO _place_order_impl;
REVOKE ALL ON FUNCTION public._place_order_impl(jsonb,jsonb,uuid) FROM PUBLIC,anon,authenticated;
ALTER TABLE public.orders ADD COLUMN request_fingerprint text;
CREATE OR REPLACE FUNCTION public.place_order(_items jsonb,_customer jsonb,_idempotency_key uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE e record; fingerprint text; result jsonb; phone text;
BEGIN
 IF _idempotency_key IS NULL OR jsonb_typeof(_customer) IS DISTINCT FROM 'object' THEN RAISE EXCEPTION 'invalid_request'; END IF;
 fingerprint := md5(_items::text || _customer::text);
 phone := public.normalize_tn_phone(_customer->>'phone');
 IF phone IS NULL THEN RAISE EXCEPTION 'invalid_phone'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(_idempotency_key::text,0));
 SELECT * INTO e FROM public.orders WHERE idempotency_key=_idempotency_key;
 IF FOUND THEN
   IF e.user_id IS DISTINCT FROM auth.uid() OR e.customer_phone <> phone OR e.request_fingerprint IS DISTINCT FROM fingerprint THEN RAISE EXCEPTION 'invalid_request'; END IF;
   RETURN jsonb_build_object('order_number',e.order_number,'total',e.total,'subtotal',e.subtotal,'delivery_fee',e.delivery_fee,'duplicate',true);
 END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('checkout-phone:'||phone,0));
 result := public._place_order_impl(_items,_customer,_idempotency_key);
 UPDATE public.orders SET request_fingerprint=fingerprint WHERE idempotency_key=_idempotency_key;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.place_order(jsonb,jsonb,uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.place_order(jsonb,jsonb,uuid) TO anon,authenticated,service_role;