-- ========== Categories, customer cart, image storage ==========

-- ---------- Categories ----------
create table if not exists public.categories (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  blurb text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- "New Arrivals" yahan nahi hai: wo products ke is_new flag se bana virtual page hai.
insert into public.categories (slug, name, blurb, sort_order) values
  ('sarees', 'Sarees', 'Graceful drapes', 1),
  ('kurtis', 'Kurtis', 'Everyday elegance', 2),
  ('womens-suits', 'Women''s Suits', 'Classic sets', 3),
  ('ethnic-wear', 'Ethnic Wear', 'Rooted in tradition', 4),
  ('party-wear', 'Party Wear', 'Made to shine', 5),
  ('traditional-wear', 'Traditional Wear', 'Festive heritage', 6)
on conflict (slug) do nothing;

-- Products ki category ab sirf valid category ho sakti hai
alter table public.products drop constraint if exists products_category_fk;
alter table public.products
  add constraint products_category_fk
  foreign key (category_slug) references public.categories(slug) on update cascade;

alter table public.categories enable row level security;
grant select on public.categories to anon, authenticated;
grant insert, update, delete on public.categories to authenticated;

drop policy if exists "categories_public_read" on public.categories;
create policy "categories_public_read" on public.categories
  for select to anon, authenticated using (is_active or public.is_admin());

drop policy if exists "categories_admin_write" on public.categories;
create policy "categories_admin_write" on public.categories
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------- Customer cart ----------
-- size/color khaali ho to '' (NULL nahi), taaki unique key aur upsert simple rahe.
create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  size text not null default '' check (char_length(size) <= 20),
  color text not null default '' check (char_length(color) <= 40),
  qty int not null check (qty between 1 and 10),
  created_at timestamptz not null default now(),
  unique (user_id, product_id, size, color)
);

alter table public.cart_items enable row level security;
revoke all on public.cart_items from anon;
grant select, insert, update, delete on public.cart_items to authenticated;

drop policy if exists "cart_select_own" on public.cart_items;
create policy "cart_select_own" on public.cart_items
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "cart_insert_own" on public.cart_items;
create policy "cart_insert_own" on public.cart_items
  for insert to authenticated with check (user_id = auth.uid());

drop policy if exists "cart_update_own" on public.cart_items;
create policy "cart_update_own" on public.cart_items
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "cart_delete_own" on public.cart_items;
create policy "cart_delete_own" on public.cart_items
  for delete to authenticated using (user_id = auth.uid());

-- ---------- Product image storage ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Public bucket: image URL sab ke liye khulta hai. Upload/delete/list sirf admin.
drop policy if exists "product_images_admin_select" on storage.objects;
create policy "product_images_admin_select" on storage.objects
  for select to authenticated using (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product_images_admin_insert" on storage.objects;
create policy "product_images_admin_insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product_images_admin_update" on storage.objects;
create policy "product_images_admin_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'product-images' and public.is_admin())
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product_images_admin_delete" on storage.objects;
create policy "product_images_admin_delete" on storage.objects
  for delete to authenticated using (bucket_id = 'product-images' and public.is_admin());