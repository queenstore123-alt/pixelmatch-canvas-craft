-- Explicit follow-up for legacy columns whose NOT NULL rules conflict with the bilingual catalog API.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='categories' AND column_name='name') THEN
    ALTER TABLE public.categories ALTER COLUMN name DROP NOT NULL;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='discount_codes' AND column_name='type') THEN
    ALTER TABLE public.discount_codes ALTER COLUMN type DROP NOT NULL;
  END IF;
END $$;
