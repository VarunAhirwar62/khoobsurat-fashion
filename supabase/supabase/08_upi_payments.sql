-- ========== UPI manual payments ==========

-- Shop settings mein UPI
alter table public.shop_settings add column if not exists upi_enabled boolean not null default false;
alter table public.shop_settings add column if not exists upi_id text;
alter table public.shop_settings add column if not exists upi_payee_name text;

alter table public.shop_settings drop constraint if exists shop_settings_upi_id_format;
alter table public.shop_settings add constraint shop_settings_upi_id_format
  check (upi_id is null or upi_id ~ '^[A-Za-z0-9._-]{2,64}@[A-Za-z][A-Za-z0-9]{1,31}$');

alter table public.shop_settings drop constraint if exists shop_settings_upi_needs_id;
alter table public.shop_settings add constraint shop_settings_upi_needs_id
  check (not upi_enabled or upi_id is not null);

-- Orders: UPI method, reference jama hone ka time, aur ek UTR = ek order
alter table public.orders add column if not exists payment_submitted_at timestamptz;

alter table public.orders drop constraint if exists orders_payment_method_check;
alter table public.orders add constraint orders_payment_method_check
  check (payment_method in ('cod', 'online', 'upi'));

create unique index if not exists orders_payment_ref_unique
  on public.orders (lower(payment_ref)) where payment_ref is not null;

-- ---------- place_order: create_order ke upar wrapper (UPI ke liye) ----------
-- Saari validation, price, stock aur total create_order hi karta hai (kuch badla nahi).
create or replace function public.place_order(
  p_customer jsonb,
  p_address jsonb,
  p_items jsonb,
  p_payment_method text,
  p_notes text default null,
  p_idempotency_key uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_settings public.shop_settings%rowtype;
  v_result jsonb;
begin
  if p_payment_method = 'upi' then
    select * into v_settings from public.shop_settings limit 1;
    if not found or not v_settings.upi_enabled or v_settings.upi_id is null then
      raise exception 'UPI payment is not available right now. Please choose Cash on Delivery.';
    end if;

    v_result := public.create_order(p_customer, p_address, p_items, 'cod', p_notes, p_idempotency_key);

    update public.orders
    set payment_method = 'upi'
    where id = (v_result->>'order_id')::uuid
      and payment_method = 'cod'
      and payment_status = 'pending'
      and created_at > now() - interval '5 minutes';

    return v_result || jsonb_build_object('payment_method', 'upi');
  end if;

  return public.create_order(p_customer, p_address, p_items, p_payment_method, p_notes, p_idempotency_key);
end;
$$;

-- ---------- Customer UTR / reference jama karta hai ----------
create or replace function public.submit_upi_payment(p_order_id uuid, p_reference text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ref text := btrim(coalesce(p_reference, ''));
  v_order public.orders%rowtype;
begin
  if v_ref !~ '^[A-Za-z0-9]{8,30}$' then
    raise exception 'Please enter the UPI reference / UTR number from your payment app (letters and numbers only).';
  end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if not found or v_order.payment_method <> 'upi' then
    raise exception 'Order not found.';
  end if;
  if v_order.payment_status <> 'pending' or v_order.status = 'cancelled' then
    raise exception 'This order can no longer accept a payment reference.';
  end if;

  begin
    update public.orders
    set payment_ref = v_ref, payment_submitted_at = now()
    where id = p_order_id;
  exception when unique_violation then
    raise exception 'This reference number has already been used for another order.';
  end;

  return jsonb_build_object('ok', true);
end;
$$;

-- ---------- Admin settings (shipping + UPI) ----------
create or replace function public.admin_update_settings(
  p_flat_shipping numeric,
  p_free_above numeric,
  p_upi_enabled boolean,
  p_upi_id text,
  p_upi_name text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_upi text := nullif(btrim(coalesce(p_upi_id, '')), '');
  v_name text := nullif(btrim(coalesce(p_upi_name, '')), '');
begin
  if not public.is_admin() then
    raise exception 'Not authorized.' using errcode = '42501';
  end if;

  if p_flat_shipping is null or p_flat_shipping < 0 or p_flat_shipping > 100000 then
    raise exception 'Enter a valid shipping charge (0 or more).';
  end if;
  if p_free_above is not null and (p_free_above < 0 or p_free_above > 10000000) then
    raise exception 'Enter a valid free-shipping amount, or leave it empty.';
  end if;
  if v_upi is not null and v_upi !~ '^[A-Za-z0-9._-]{2,64}@[A-Za-z][A-Za-z0-9]{1,31}$' then
    raise exception 'Please enter a valid UPI ID (like name@bank).';
  end if;
  if coalesce(p_upi_enabled, false) and v_upi is null then
    raise exception 'Enter the UPI ID before turning on UPI payments.';
  end if;
  if char_length(coalesce(v_name, '')) > 60 then
    raise exception 'Payee name can be up to 60 characters.';
  end if;

  update public.shop_settings
  set flat_shipping_charge = p_flat_shipping,
      free_shipping_above = p_free_above,
      upi_enabled = coalesce(p_upi_enabled, false),
      upi_id = v_upi,
      upi_payee_name = v_name
  where id = true;
end;
$$;

revoke all on function public.place_order(jsonb, jsonb, jsonb, text, text, uuid) from public;
revoke all on function public.submit_upi_payment(uuid, text) from public;
revoke all on function public.admin_update_settings(numeric, numeric, boolean, text, text) from public;
grant execute on function public.place_order(jsonb, jsonb, jsonb, text, text, uuid) to anon, authenticated;
grant execute on function public.submit_upi_payment(uuid, text) to anon, authenticated;
grant execute on function public.admin_update_settings(numeric, numeric, boolean, text, text) to authenticated;