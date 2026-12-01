-- ========== Product reviews ==========

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  order_id uuid references public.orders(id) on delete set null,
  rating int not null check (rating between 1 and 5),
  comment text check (comment is null or char_length(comment) <= 1000),
  images text[] not null default '{}' check (cardinality(images) <= 3),
  reviewer_name text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'hidden')),
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);
create index if not exists reviews_product_idx on public.reviews (product_id, status, created_at desc);
create index if not exists reviews_status_idx on public.reviews (status, created_at desc);

alter table public.reviews enable row level security;
revoke all on public.reviews from anon, authenticated;
grant select on public.reviews to authenticated;

-- Customer apna review, admin sab. Likhna sirf functions se.
drop policy if exists "reviews_read_own_or_admin" on public.reviews;
create policy "reviews_read_own_or_admin" on public.reviews
  for select to authenticated using (user_id = auth.uid() or public.is_admin());

-- Public ko sirf approved reviews aur sirf safe columns (user_id nahi)
create or replace view public.product_reviews_public as
  select id, product_id, rating, comment, images, reviewer_name, created_at
  from public.reviews where status = 'approved';

create or replace view public.product_review_stats as
  select product_id,
         count(*)::int as review_count,
         round(avg(rating)::numeric, 1) as average_rating,
         (count(*) filter (where rating = 1))::int as r1,
         (count(*) filter (where rating = 2))::int as r2,
         (count(*) filter (where rating = 3))::int as r3,
         (count(*) filter (where rating = 4))::int as r4,
         (count(*) filter (where rating = 5))::int as r5
  from public.reviews where status = 'approved' group by product_id;

grant select on public.product_reviews_public, public.product_review_stats to anon, authenticated;

-- ---------- Helpers ----------
create or replace function public.has_purchased(p_product uuid)
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.orders o join public.order_items i on i.order_id = o.id
    where o.user_id = auth.uid() and o.status = 'delivered' and i.product_id = p_product
  );
$$;

create or replace function public.has_delivered_order()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (select 1 from public.orders where user_id = auth.uid() and status = 'delivered');
$$;

-- Product page par: kya ye user review likh sakta hai?
create or replace function public.get_review_eligibility(p_product_id uuid)
returns jsonb
language plpgsql stable security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_status text;
begin
  if v_uid is null then
    return jsonb_build_object('can_review', false, 'reason', 'login');
  end if;

  select status into v_status from public.reviews where user_id = v_uid and product_id = p_product_id;
  if found then
    return jsonb_build_object('can_review', false, 'reason', 'already_reviewed', 'status', v_status);
  end if;

  if not public.has_purchased(p_product_id) then
    return jsonb_build_object('can_review', false, 'reason', 'not_purchased');
  end if;

  return jsonb_build_object('can_review', true);
end;
$$;

-- ---------- Review jama karna ----------
create or replace function public.submit_review(
  p_product_id uuid,
  p_rating int,
  p_comment text default null,
  p_images text[] default '{}'
)
returns jsonb
language plpgsql security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_comment text := nullif(btrim(coalesce(p_comment, '')), '');
  v_images text[] := coalesce(p_images, '{}');
  v_order uuid;
  v_name text;
  v_words text[];
  v_display text;
begin
  if v_uid is null then
    raise exception 'Please log in to write a review.';
  end if;
  if p_rating is null or p_rating not between 1 and 5 then
    raise exception 'Please choose a rating from 1 to 5 stars.';
  end if;
  if v_comment is not null and (char_length(v_comment) < 5 or char_length(v_comment) > 1000) then
    raise exception 'Your comment should be 5 to 1000 characters.';
  end if;
  if cardinality(v_images) > 3 then
    raise exception 'You can add up to 3 photos.';
  end if;
  if exists (
    select 1 from unnest(v_images) u
    where u !~ ('^https://[^/]+/storage/v1/object/public/review-images/' || v_uid::text || '/[A-Za-z0-9._-]+$')
  ) then
    raise exception 'One of the photos is not valid. Please upload it again.';
  end if;

  -- Verified purchase: Delivered order jisme ye product ho
  select o.id into v_order
  from public.orders o join public.order_items i on i.order_id = o.id
  where o.user_id = v_uid and o.status = 'delivered' and i.product_id = p_product_id
  order by o.created_at desc limit 1;
  if v_order is null then
    raise exception 'You can review a product after your order for it has been delivered.';
  end if;

  if exists (select 1 from public.reviews where user_id = v_uid and product_id = p_product_id) then
    raise exception 'You have already reviewed this product.';
  end if;

  -- Public naam: "Priya S."
  select btrim(coalesce(full_name, '')) into v_name from public.profiles where id = v_uid;
  v_name := coalesce(nullif(v_name, ''), 'Customer');
  v_words := regexp_split_to_array(v_name, '\s+');
  v_display := left(v_words[1], 20);
  if array_length(v_words, 1) > 1 then
    v_display := v_display || ' ' || upper(left(v_words[array_length(v_words, 1)], 1)) || '.';
  end if;

  insert into public.reviews (product_id, user_id, order_id, rating, comment, images, reviewer_name, status)
  values (p_product_id, v_uid, v_order, p_rating, v_comment, v_images, v_display, 'pending');

  return jsonb_build_object('status', 'pending');
end;
$$;

-- ---------- Admin ----------
create or replace function public.admin_set_review_status(p_id uuid, p_status text)
returns void
language plpgsql security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Not authorized.' using errcode = '42501';
  end if;
  if p_status not in ('pending', 'approved', 'hidden') then
    raise exception 'Invalid review status.';
  end if;
  update public.reviews set status = p_status where id = p_id;
  if not found then
    raise exception 'Review not found.';
  end if;
end;
$$;

create or replace function public.admin_delete_review(p_id uuid)
returns text[]
language plpgsql security definer
set search_path = public
as $$
declare
  v_images text[];
begin
  if not public.is_admin() then
    raise exception 'Not authorized.' using errcode = '42501';
  end if;
  delete from public.reviews where id = p_id returning images into v_images;
  if not found then
    raise exception 'Review not found.';
  end if;
  return v_images;
end;
$$;

revoke all on function public.has_purchased(uuid) from public, anon;
revoke all on function public.has_delivered_order() from public, anon;
revoke all on function public.get_review_eligibility(uuid) from public;
revoke all on function public.submit_review(uuid, int, text, text[]) from public, anon;
revoke all on function public.admin_set_review_status(uuid, text) from public, anon;
revoke all on function public.admin_delete_review(uuid) from public, anon;
grant execute on function public.has_purchased(uuid) to authenticated;
grant execute on function public.has_delivered_order() to authenticated;
grant execute on function public.get_review_eligibility(uuid) to anon, authenticated;
grant execute on function public.submit_review(uuid, int, text, text[]) to authenticated;
grant execute on function public.admin_set_review_status(uuid, text) to authenticated;
grant execute on function public.admin_delete_review(uuid) to authenticated;

-- ---------- Review photos ka storage ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('review-images', 'review-images', true, 1048576, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Customer sirf apne folder (<user id>/...) mein, aur sirf tab jab uska koi order Delivered ho
drop policy if exists "review_images_insert_own" on storage.objects;
create policy "review_images_insert_own" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'review-images'
    and (storage.foldername(name))[1] = auth.uid()::text
    and public.has_delivered_order()
  );

drop policy if exists "review_images_read_own_or_admin" on storage.objects;
create policy "review_images_read_own_or_admin" on storage.objects
  for select to authenticated
  using (bucket_id = 'review-images' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

drop policy if exists "review_images_delete_own_or_admin" on storage.objects;
create policy "review_images_delete_own_or_admin" on storage.objects
  for delete to authenticated
  using (bucket_id = 'review-images' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));