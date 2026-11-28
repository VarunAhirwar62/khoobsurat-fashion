-- DEMO products (price NULL, kyunki koi price invent nahi karni).
-- Real products admin panel (Step 8) se aayenge. Launch se pehle ye demo rows delete kar dena:
--   delete from public.products where is_demo = true;

insert into public.products (name, description, category_slug, sizes, colors, is_new, is_best_seller, is_demo)
select v.name,
       'Demo product for design preview. The real description will come from the admin panel once products are added.',
       v.cat, v.sizes::text[], v.colors::jsonb, v.is_new, v.is_best, true
from (values
  ('Embroidered Festive Saree', 'sarees', '{}', '[{"name":"Maroon","hex":"#7B2D3B"},{"name":"Teal","hex":"#2F6F6B"},{"name":"Gold","hex":"#B08D57"}]', true, false),
  ('Border Work Saree', 'sarees', '{}', '[{"name":"Navy","hex":"#2B3A55"},{"name":"Rose","hex":"#C98B93"}]', false, true),
  ('Printed Cotton Kurti', 'kurtis', '{S,M,L,XL,XXL}', '[{"name":"Teal","hex":"#2F6F6B"},{"name":"Ivory","hex":"#EFE6D2"},{"name":"Rose","hex":"#C98B93"}]', true, false),
  ('Anarkali-Style Kurti', 'kurtis', '{S,M,L,XL,XXL}', '[{"name":"Maroon","hex":"#7B2D3B"},{"name":"Olive","hex":"#6B6B3A"}]', false, true),
  ('Straight-Cut Suit Set', 'womens-suits', '{S,M,L,XL,XXL}', '[{"name":"Navy","hex":"#2B3A55"},{"name":"Ivory","hex":"#EFE6D2"}]', true, false),
  ('Palazzo Suit Set', 'womens-suits', '{S,M,L,XL,XXL}', '[{"name":"Olive","hex":"#6B6B3A"},{"name":"Rose","hex":"#C98B93"},{"name":"Black","hex":"#2A2220"}]', false, false),
  ('Classic Ethnic Set', 'ethnic-wear', '{S,M,L,XL,XXL}', '[{"name":"Gold","hex":"#B08D57"},{"name":"Maroon","hex":"#7B2D3B"}]', false, true),
  ('Embroidered Ethnic Jacket Set', 'ethnic-wear', '{S,M,L,XL,XXL}', '[{"name":"Black","hex":"#2A2220"},{"name":"Teal","hex":"#2F6F6B"}]', false, false),
  ('Evening Party Gown', 'party-wear', '{S,M,L,XL,XXL}', '[{"name":"Black","hex":"#2A2220"},{"name":"Maroon","hex":"#7B2D3B"},{"name":"Navy","hex":"#2B3A55"}]', true, false),
  ('Sequin-Look Party Dress', 'party-wear', '{S,M,L,XL,XXL}', '[{"name":"Gold","hex":"#B08D57"},{"name":"Black","hex":"#2A2220"}]', false, false),
  ('Festive Traditional Outfit', 'traditional-wear', '{S,M,L,XL,XXL}', '[{"name":"Maroon","hex":"#7B2D3B"},{"name":"Gold","hex":"#B08D57"}]', false, true),
  ('Heritage Lehenga Set', 'traditional-wear', '{S,M,L,XL,XXL}', '[{"name":"Rose","hex":"#C98B93"},{"name":"Teal","hex":"#2F6F6B"}]', false, false)
) as v(name, cat, sizes, colors, is_new, is_best);