-- Seed the 24 Tunisian governorates as inactive delivery zones.
-- Safe to re-run: existing configured zones are never overwritten.
WITH governorates(fr, ar, position) AS (
  VALUES
    ('Tunis','تونس',1),
    ('Ariana','أريانة',2),
    ('Ben Arous','بن عروس',3),
    ('Manouba','منوبة',4),
    ('Nabeul','نابل',5),
    ('Zaghouan','زغوان',6),
    ('Bizerte','بنزرت',7),
    ('Béja','باجة',8),
    ('Jendouba','جندوبة',9),
    ('Kef','الكاف',10),
    ('Siliana','سليانة',11),
    ('Sousse','سوسة',12),
    ('Monastir','المنستير',13),
    ('Mahdia','المهدية',14),
    ('Sfax','صفاقس',15),
    ('Kairouan','القيروان',16),
    ('Kasserine','القصرين',17),
    ('Sidi Bouzid','سيدي بوزيد',18),
    ('Gabès','قابس',19),
    ('Médenine','مدنين',20),
    ('Tataouine','تطاوين',21),
    ('Gafsa','قفصة',22),
    ('Tozeur','توزر',23),
    ('Kébili','قبلي',24)
)
INSERT INTO public.delivery_settings (
  governorate, zone_name_fr, zone_name_ar, governorates,
  fee, is_active, sort_order
)
SELECT g.fr, g.fr, g.ar, ARRAY[g.fr]::text[],
       0, false, g.position
FROM governorates g
WHERE NOT EXISTS (
  SELECT 1
  FROM public.delivery_settings d
  WHERE d.governorate = g.fr
     OR d.governorates @> ARRAY[g.fr]::text[]
)
ON CONFLICT (governorate) DO NOTHING;
