-- ========== Step 8: hardening ==========

-- Request ke IP ka scrambled (hash) version. Sirf rate-limit ke liye.
create or replace function public.request_ip_hash()
returns text
language sql stable
as $$
  select case when ip is null then null else md5(ip || ':khoobsurat') end
  from (
    select nullif(btrim(split_part(
      coalesce(nullif(current_setting('request.headers', true), '')::json ->> 'x-forwarded-for', ''), ',', 1)), '') as ip
  ) s
$$;

alter table public.orders add column if not exists created_ip text;
alter table public.bookings add column if not exists created_ip text;
create index if not exists orders_ip_idx on public.orders (created_ip, created_at);
create index if not exists bookings_ip_idx on public.bookings (created_ip, created_at);

-- Ek network se 1 ghante mein max 10 orders / 6 appointment requests
create or replace function public.orders_ip_guard()
returns trigger
language plpgsql security definer
set search_path = public
as $$
declare
  v_ip text := public.request_ip_hash();
  v_recent int;
begin
  if v_ip is not null then
    select count(*) into v_recent from public.orders
    where created_ip = v_ip and created_at > now() - interval '1 hour';
    if v_recent >= 10 then
      raise exception 'Too many orders from your network right now. Please contact us on WhatsApp.';
    end if;
    new.created_ip := v_ip;
  end if;
  return new;
end;
$$;

create or replace function public.bookings_ip_guard()
returns trigger
language plpgsql security definer
set search_path = public
as $$
declare
  v_ip text := public.request_ip_hash();
  v_recent int;
begin
  if v_ip is not null then
    select count(*) into v_recent from public.bookings
    where created_ip = v_ip and created_at > now() - interval '1 hour';
    if v_recent >= 6 then
      raise exception 'Too many requests from your network. Please contact us on WhatsApp.';
    end if;
    new.created_ip := v_ip;
  end if;
  return new;
end;
$$;

drop trigger if exists orders_ip_guard on public.orders;
create trigger orders_ip_guard before insert on public.orders
  for each row execute function public.orders_ip_guard();

drop trigger if exists bookings_ip_guard on public.bookings;
create trigger bookings_ip_guard before insert on public.bookings
  for each row execute function public.bookings_ip_guard();

-- Orders ab SIRF place_order() se (wo create_order ko andar se call karta hai)
revoke execute on function public.create_order(jsonb, jsonb, jsonb, text, text, uuid) from public, anon, authenticated;

-- Least privilege: anon ko sirf wahi functions jo uske liye hain
revoke execute on function public.admin_update_order(uuid, text, text) from public, anon;
revoke execute on function public.admin_dashboard_stats() from public, anon;
revoke execute on function public.admin_save_product(uuid, jsonb, jsonb) from public, anon;
revoke execute on function public.admin_update_settings(numeric, numeric, boolean, text, text) from public, anon;
revoke execute on function public.update_my_profile(text, text) from public, anon;
revoke execute on function public.claim_my_guest_orders() from public, anon;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.apply_stock_on_order_item() from public, anon, authenticated;
revoke execute on function public.orders_ip_guard() from public, anon, authenticated;
revoke execute on function public.bookings_ip_guard() from public, anon, authenticated;
revoke all on public.profiles, public.inventory, public.orders, public.order_items, public.bookings, public.cart_items from anon;

-- ---------- OPTIONAL: bina payment ke UPI orders apne aap cancel (stock wapas) ----------
-- Sirf wahi orders jinme customer ne UTR bhi nahi bheja. Ghante owner tay kare (neeche 48 example hai).
create or replace function public.expire_unpaid_upi_orders(p_hours int default 48)
returns int
language plpgsql security definer
set search_path = public
as $$
declare
  r record;
  v_item record;
  v_count int := 0;
begin
  for r in
    select id from public.orders
    where payment_method = 'upi' and payment_status = 'pending' and status = 'pending'
      and payment_ref is null
      and created_at < now() - make_interval(hours => p_hours)
    for update skip locked
  loop
    for v_item in
      select product_id, size, quantity from public.order_items
      where order_id = r.id and product_id is not null
    loop
      update public.inventory set quantity = quantity + v_item.quantity
      where product_id = v_item.product_id and size = coalesce(v_item.size, '');
    end loop;
    update public.orders set status = 'cancelled' where id = r.id;
    v_count := v_count + 1;
  end loop;
  return v_count;
end;
$$;
revoke all on function public.expire_unpaid_upi_orders(int) from public, anon, authenticated;

-- Schedule karne ke liye: Dashboard -> Database -> Extensions mein "pg_cron" ON karo, phir ye chalao:
-- select cron.schedule('expire-unpaid-upi', '0 * * * *', $$select public.expire_unpaid_upi_orders(48)$$);