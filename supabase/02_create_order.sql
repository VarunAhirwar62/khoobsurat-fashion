-- ========== create_order(): server-side order creation ==========
-- Browser sirf product_id, size, color, qty bhejta hai.
-- Price, subtotal, shipping aur total yahin database se nikalte hain.
-- Hamare RAISE EXCEPTION messages user ko dikhaye jaate hain (error code P0001).

create or replace function public.create_order(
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
  v_existing public.orders%rowtype;
  v_prod public.products%rowtype;
  v_item jsonb;
  v_name text;
  v_email text;
  v_phone text;
  v_line1 text;
  v_line2 text;
  v_landmark text;
  v_city text;
  v_state text;
  v_pincode text;
  v_notes text;
  v_pid uuid;
  v_qty int;
  v_size text;
  v_color text;
  v_recent int;
  v_lines jsonb := '[]'::jsonb;
  v_subtotal numeric(10,2) := 0;
  v_shipping numeric(10,2) := 0;
  v_total numeric(10,2);
  v_order_id uuid;
  v_order_number text;
begin
  -- Duplicate submit (double click / retry): pehle wala order hi wapas do
  if p_idempotency_key is not null then
    select * into v_existing from public.orders where idempotency_key = p_idempotency_key;
    if found then
      return jsonb_build_object(
        'order_id', v_existing.id, 'order_number', v_existing.order_number,
        'subtotal', v_existing.subtotal, 'shipping', v_existing.shipping_charge,
        'total', v_existing.total, 'payment_method', v_existing.payment_method,
        'payment_status', v_existing.payment_status
      );
    end if;
  end if;

  -- ---- Customer validation ----
  v_name := btrim(coalesce(p_customer->>'name', ''));
  if char_length(v_name) < 2 or char_length(v_name) > 80 then
    raise exception 'Please enter your full name.';
  end if;

  v_email := lower(btrim(coalesce(p_customer->>'email', '')));
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or char_length(v_email) > 120 then
    raise exception 'Please enter a valid email address.';
  end if;

  v_phone := regexp_replace(coalesce(p_customer->>'phone', ''), '[\s-]', '', 'g');
  if char_length(v_phone) > 10 then
    v_phone := regexp_replace(v_phone, '^(\+91|91|0)', '');
  end if;
  if v_phone !~ '^[6-9][0-9]{9}$' then
    raise exception 'Please enter a valid 10-digit mobile number.';
  end if;

  -- ---- Address validation ----
  v_line1 := btrim(coalesce(p_address->>'line1', ''));
  if char_length(v_line1) < 5 or char_length(v_line1) > 120 then
    raise exception 'Please enter your house number and street.';
  end if;

  v_line2 := nullif(btrim(coalesce(p_address->>'line2', '')), '');
  if char_length(coalesce(v_line2, '')) > 120 then
    raise exception 'Address line 2 is too long.';
  end if;

  v_landmark := nullif(btrim(coalesce(p_address->>'landmark', '')), '');
  if char_length(coalesce(v_landmark, '')) > 80 then
    raise exception 'Landmark is too long.';
  end if;

  v_city := btrim(coalesce(p_address->>'city', ''));
  if char_length(v_city) < 2 or char_length(v_city) > 60 then
    raise exception 'Please enter your city.';
  end if;

  v_state := btrim(coalesce(p_address->>'state', ''));
  if not (v_state = any (array[
    'Andaman and Nicobar Islands','Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chandigarh',
    'Chhattisgarh','Dadra and Nagar Haveli and Daman and Diu','Delhi','Goa','Gujarat','Haryana',
    'Himachal Pradesh','Jammu and Kashmir','Jharkhand','Karnataka','Kerala','Ladakh','Lakshadweep',
    'Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Puducherry',
    'Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand',
    'West Bengal'
  ])) then
    raise exception 'Please select a valid state.';
  end if;

  v_pincode := btrim(coalesce(p_address->>'pincode', ''));
  if v_pincode !~ '^[1-9][0-9]{5}$' then
    raise exception 'Please enter a valid 6-digit pincode.';
  end if;

  v_notes := nullif(btrim(coalesce(p_notes, '')), '');
  if char_length(coalesce(v_notes, '')) > 500 then
    raise exception 'Order notes can be up to 500 characters.';
  end if;

  -- ---- Settings, payment method, abuse limit ----
  select * into v_settings from public.shop_settings limit 1;
  if not found then
    raise exception 'The shop is not configured yet. Please contact us on WhatsApp.';
  end if;

  if p_payment_method = 'online' then
    if not v_settings.online_payments_enabled then
      raise exception 'Online payment is not available yet. Please choose Cash on Delivery.';
    end if;
  elsif p_payment_method is distinct from 'cod' then
    raise exception 'Please choose a valid payment method.';
  end if;

  select count(*) into v_recent from public.orders
  where customer_phone = v_phone and created_at > now() - interval '1 hour';
  if v_recent >= 5 then
    raise exception 'Too many orders from this number. Please contact us on WhatsApp.';
  end if;

  -- ---- Items: price DATABASE se ----
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Your cart is empty.';
  end if;
  if jsonb_array_length(p_items) > 20 then
    raise exception 'Too many items in one order. Please contact us on WhatsApp.';
  end if;

  for v_item in select value from jsonb_array_elements(p_items) loop
    begin
      v_pid := (v_item->>'product_id')::uuid;
      v_qty := (v_item->>'qty')::int;
    exception when others then
      raise exception 'Some items in your cart are no longer available. Please clear your cart and add them again.';
    end;

    if v_qty is null or v_qty < 1 or v_qty > 10 then
      raise exception 'Quantity must be between 1 and 10 for each item.';
    end if;

    select * into v_prod from public.products where id = v_pid and is_active;
    if not found then
      raise exception 'Some items in your cart are no longer available. Please clear your cart and add them again.';
    end if;

    if v_prod.is_demo and not v_settings.allow_demo_orders then
      raise exception '"%" is a demo product and cannot be ordered.', v_prod.name;
    end if;

    if v_prod.price is null then
      raise exception 'The price for "%" is not available yet. Please enquire on WhatsApp.', v_prod.name;
    end if;

    v_size := nullif(btrim(coalesce(v_item->>'size', '')), '');
    v_color := nullif(btrim(coalesce(v_item->>'color', '')), '');

    if cardinality(v_prod.sizes) > 0 then
      if v_size is null or not (v_size = any (v_prod.sizes)) then
        raise exception 'Please choose a valid size for "%".', v_prod.name;
      end if;
    else
      v_size := null;
    end if;

    if jsonb_array_length(v_prod.colors) > 0 then
      if v_color is null or not exists (
        select 1 from jsonb_array_elements(v_prod.colors) c where c->>'name' = v_color
      ) then
        raise exception 'Please choose a valid color for "%".', v_prod.name;
      end if;
    else
      v_color := null;
    end if;

    v_subtotal := v_subtotal + (v_prod.price * v_qty);
    v_lines := v_lines || jsonb_build_array(jsonb_build_object(
      'product_id', v_prod.id, 'name', v_prod.name, 'size', v_size, 'color', v_color,
      'unit_price', v_prod.price, 'qty', v_qty, 'line_total', v_prod.price * v_qty
    ));
  end loop;

  -- ---- Shipping aur total: server par ----
  if v_settings.free_shipping_above is not null and v_subtotal >= v_settings.free_shipping_above then
    v_shipping := 0;
  else
    v_shipping := v_settings.flat_shipping_charge;
  end if;
  v_total := v_subtotal + v_shipping;

  -- ---- Order save ----
  v_order_number := 'KF' || to_char(now() at time zone 'Asia/Kolkata', 'YYMMDD') || '-'
                    || lpad(nextval('public.order_number_seq')::text, 5, '0');

  begin
    insert into public.orders (
      order_number, idempotency_key, user_id, customer_name, customer_email, customer_phone,
      shipping_address, subtotal, shipping_charge, total,
      payment_method, payment_status, status, notes
    ) values (
      v_order_number, p_idempotency_key, auth.uid(), v_name, v_email, v_phone,
      jsonb_build_object('line1', v_line1, 'line2', v_line2, 'landmark', v_landmark,
                         'city', v_city, 'state', v_state, 'pincode', v_pincode),
      v_subtotal, v_shipping, v_total,
      p_payment_method, 'pending', 'pending', v_notes
    ) returning id into v_order_id;
  exception when unique_violation then
    -- Ek saath do requests aayi to pehla order wapas do
    select * into v_existing from public.orders where idempotency_key = p_idempotency_key;
    if found then
      return jsonb_build_object(
        'order_id', v_existing.id, 'order_number', v_existing.order_number,
        'subtotal', v_existing.subtotal, 'shipping', v_existing.shipping_charge,
        'total', v_existing.total, 'payment_method', v_existing.payment_method,
        'payment_status', v_existing.payment_status
      );
    end if;
    raise;
  end;

  insert into public.order_items (order_id, product_id, product_name, size, color, unit_price, quantity, line_total)
  select v_order_id, (l->>'product_id')::uuid, l->>'name', l->>'size', l->>'color',
         (l->>'unit_price')::numeric, (l->>'qty')::int, (l->>'line_total')::numeric
  from jsonb_array_elements(v_lines) l;

  return jsonb_build_object(
    'order_id', v_order_id, 'order_number', v_order_number,
    'subtotal', v_subtotal, 'shipping', v_shipping, 'total', v_total,
    'payment_method', p_payment_method, 'payment_status', 'pending'
  );
end;
$$;

-- Sirf ye function browser se chal sakta hai
revoke all on function public.create_order(jsonb, jsonb, jsonb, text, text, uuid) from public;
grant execute on function public.create_order(jsonb, jsonb, jsonb, text, text, uuid) to anon, authenticated;