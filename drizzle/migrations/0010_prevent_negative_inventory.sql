-- Prevent inventory movements from reducing variant stock below zero.
CREATE OR REPLACE FUNCTION public.apply_inventory_movement()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
  UPDATE public.product_variants
  SET stock = stock + NEW.quantity_change
  WHERE id = NEW.variant_id
    AND stock + NEW.quantity_change >= 0;

  IF NOT FOUND THEN
    IF EXISTS (SELECT 1 FROM public.product_variants WHERE id = NEW.variant_id) THEN
      RAISE EXCEPTION 'insufficient_stock';
    END IF;
    RAISE EXCEPTION 'variant_not_found';
  END IF;

  RETURN NEW;
END;
$$;
