-- ========== Step 7: admin dashboard, inventory, order management ==========

-- ---------- Data safety constraints ----------
alter table public.categories drop constraint if exists categories_slug_reserved;
alter table public.categories add constraint categories_slug_reserved check (slug <> 'new-arrivals');

alter table public.products drop constraint if exists products_price_positive;
alter table public.products add constraint products_price_positive check (price is null or price > 0);

alter table public.products drop constraint if exists products_original_gt_price;
alter table public.products add constraint products_original_gt_price
  check (original_price is null or price is null or original_price > price);

-- ---------- Inventory (stock per size) ----------
-- Row nahi = stock track nahi ho raha (limit nahi). size '' = bina size wale products.
create table if not exists public.inventory (
  product_id uuid not null references public.products(id) on delete cascade,
  size text not null default '',
  quantity int not null check (quantity >= 0),
  primary key (product_id, size)
);

alter table public.inventory enable row level security;
revoke all on public.inventory from anon, authenticated;
grant select on public.inventory to authenticated;

drop policy if exists "inventory_admin_read" on public.inventory;
create policy "inventory_admin_read" on public.inventory
  for select to authenticated using (public.is_admin());
-- Likhna sirf admin_save_product() aur order trigger se hota hai.

-- ---------- Order place hone par stock kam ho ----------
create or replace function public.apply_stock_on_order_item()
returns trigger
language plpgsql security definer
set search_path = public
as $$
declare
  v_size text := coalesce(new.size, '');
  v_left int;
begin
  if new.product_id is null then
    return new;
  end if;

  update public.inventory
  set quantity = quantity - new.quantity
  where product_id = new.product_id and size = v_size and quantity >= new.quantity;

  if not found then
    select quantity into v_left from public.inventory
    where product_id = new.product_id and size = v_size;

    if found then
      if v_left = 0 then
        raise exception 'Sorry, "%" is out of stock for the size you chose.', new.product_name;
      else
        raise exception 'Sorry, only % left in stock for "%". Please reduce the quantity.', v_left, new.product_name;
      end if;
    end if;
    -- inventory row nahi: stock track nahi ho raha, order allowed
  end if;
  return new;
end;
$$;

drop trigger if exists order_items_stock on public.order_items;
create trigger order_items_stock
  before insert on public.order_items
  for each row execute function public.apply_stock_on_order_item();

-- ---------- Order status: sirf function se (stock wapas karne ke liye) ----------
drop policy if exists "orders_admin_update" on public.orders;
revoke update on public.orders from authenticated;

create or replace function public.admin_update_order(
  p_order_id uuid,
  p_status text default null,
  p_payment_status text default null
)
returns jsonb
language plpgsql security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_item record;
begin
  if not public.is_admin() then
    raise exception 'Not authorized.' using errcode = '42501';
  end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'Order not found.';
  end if;

  if p_status is not null and p_status not in ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled') then
    raise exception 'Invalid order status.';
  end if;
  if p_payment_status is not null and p_payment_status not in ('pending', 'paid', 'failed', 'refunded') then
    raise exception 'Invalid payment status.';
  end if;

  if p_status is not null and p_status <> v_order.status then
    if v_order.status in ('cancelled', 'delivered') then
      raise exception 'A % order cannot be changed.', v_order.status;
    end if;

    -- Cancel hone par track kiya hua stock wapas
    if p_status = 'cancelled' then
      for v_item in
        select product_id, size, quantity from public.order_items
        where order_id = p_order_id and product_id is not null
      loop
        update public.inventory
        set quantity = quantity + v_item.quantity
        where product_id = v_item.product_id and size = coalesce(v_item.size, '');
      end loop;
    end if;
  end if;

  update public.orders
  set status = coalesce(p_status, status),
      payment_status = coalesce(p_payment_status, payment_status)
  where id = p_order_id
  returning * into v_order;

  return jsonb_build_object('status', v_order.status, 'payment_status', v_order.payment_status);
end;
$$;

-- ---------- Dashboard stats (sab real data) ----------
create or replace function public.admin_dashboard_stats()
returns jsonb
language plpgsql stable security definer
set search_path = public
as $$
declare
  v_today date := (now() at time zone 'Asia/Kolkata')::date;
begin
  if not public.is_admin() then
    raise exception 'Not authorized.' using errcode = '42501';
  end if;

  return jsonb_build_object(
    'total_orders', (select count(*) from public.orders),
    'pending_orders', (select count(*) from public.orders where status = 'pending'),
    'total_products', (select count(*) from public.products),
    'active_products', (select count(*) from public.products where is_active),
    'total_customers', (select count(*) from public.profiles where role = 'customer'),
    'total_revenue', (select coalesce(sum(total), 0) from public.orders where status <> 'cancelled'),
    'collected_revenue', (select coalesce(sum(total), 0) from public.orders
                          where payment_status = 'paid' and status <> 'cancelled'),
    'new_bookings', (select count(*) from public.bookings where status = 'new'),
    'orders_by_status', (
      select coalesce(jsonb_object_agg(status, c), '{}'::jsonb)
      from (select status, count(*) as c from public.orders group by status) s
    ),
    'daily', (
      select coalesce(jsonb_agg(
               jsonb_build_object('day', g.d::date, 'revenue', coalesce(r.rev, 0), 'orders', coalesce(r.cnt, 0))
               order by g.d), '[]'::jsonb)
      from generate_series((v_today - 29)::timestamp, v_today::timestamp, interval '1 day') as g(d)
      left join (
        select (created_at at time zone 'Asia/Kolkata')::date as day, sum(total) as rev, count(*) as cnt
        from public.orders
        where status <> 'cancelled'
          and created_at >= ((v_today - 29)::timestamp at time zone 'Asia/Kolkata')
        group by 1
      ) r on r.day = g.d::date
    ),
    'low_stock', (
      select coalesce(jsonb_agg(x), '[]'::jsonb)
      from (
        select p.name, i.size, i.quantity
        from public.inventory i join public.products p on p.id = i.product_id
        where i.quantity <= 5
        order by i.quantity, p.name
        limit 10
      ) x
    )
  );
end;
$$;

-- ---------- Product + stock ek saath (atomic, server par validate) ----------
create or replace function public.admin_save_product(
  p_id uuid,
  p_product jsonb,
  p_inventory jsonb default '[]'::jsonb
)
returns uuid
language plpgsql security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_name text;
  v_desc text;
  v_cat text;
  v_price numeric(10,2);
  v_orig numeric(10,2);
  v_sizes text[];
  v_colors jsonb;
  v_images text[];
  v_row jsonb;
  v_size text;
  v_qty int;
  v_seen text[] := '{}';
begin
  if not public.is_admin() then
    raise exception 'Not authorized.' using errcode = '42501';
  end if;
  if jsonb_typeof(p_product) is distinct from 'object' then
    raise exception 'Invalid product data.';
  end if;

  v_name := btrim(coalesce(p_product->>'name', ''));
  if char_length(v_name) < 2 or char_length(v_name) > 120 then
    raise exception 'Please enter a product name (2 to 120 characters).';
  end if;

  v_desc := nullif(btrim(coalesce(p_product->>'description', '')), '');
  if char_length(coalesce(v_desc, '')) > 2000 then
    raise exception 'Description can be up to 2000 characters.';
  end if;

  v_cat := btrim(coalesce(p_product->>'category_slug', ''));
  if not exists (select 1 from public.categories where slug = v_cat) then
    raise exception 'Please choose a valid category.';
  end if;

  begin
    v_price := (p_product->>'price')::numeric;
    v_orig := (p_product->>'original_price')::numeric;
  exception when others then
    raise exception 'Please enter valid prices.';
  end;
  if v_price is not null and (v_price <= 0 or v_price > 1000000) then
    raise exception 'Price must be more than 0 and at most 10,00,000.';
  end if;
  if v_orig is not null and v_price is null then
    raise exception 'Enter the selling price before the original price.';
  end if;
  if v_orig is not null and (v_orig <= v_price or v_orig > 1000000) then
    raise exception 'Original price must be higher than the selling price.';
  end if;

  if jsonb_typeof(coalesce(p_product->'sizes', '[]'::jsonb)) <> 'array' then
    raise exception 'Invalid sizes.';
  end if;
  select coalesce(array_agg(btrim(s)), '{}') into v_sizes
  from jsonb_array_elements_text(coalesce(p_product->'sizes', '[]'::jsonb)) as s;
  if cardinality(v_sizes) > 12
     or exists (select 1 from unnest(v_sizes) z where char_length(z) < 1 or char_length(z) > 20)
     or cardinality(v_sizes) <> (select count(distinct z) from unnest(v_sizes) z) then
    raise exception 'Sizes must be unique, up to 12, and 1 to 20 characters each.';
  end if;

  v_colors := coalesce(p_product->'colors', '[]'::jsonb);
  if jsonb_typeof(v_colors) <> 'array' or jsonb_array_length(v_colors) > 12 then
    raise exception 'Invalid colors.';
  end if;
  if exists (
    select 1 from jsonb_array_elements(v_colors) c
    where jsonb_typeof(c) <> 'object'
       or char_length(btrim(coalesce(c->>'name', ''))) not between 1 and 40
       or coalesce(c->>'hex', '') !~ '^#[0-9A-Fa-f]{6}$'
  ) then
    raise exception 'Each color needs a name (up to 40 characters) and a valid color value.';
  end if;

  if jsonb_typeof(coalesce(p_product->'images', '[]'::jsonb)) <> 'array' then
    raise exception 'Invalid product images.';
  end if;
  select coalesce(array_agg(i), '{}') into v_images
  from jsonb_array_elements_text(coalesce(p_product->'images', '[]'::jsonb)) as i;
  if cardinality(v_images) > 8
     or exists (select 1 from unnest(v_images) u
                where u !~ '^https://[^/]+/storage/v1/object/public/product-images/[A-Za-z0-9/_.-]+$') then
    raise exception 'Invalid product images.';
  end if;

  if p_id is null then
    insert into public.products (name, description, category_slug, price, original_price,
                                 images, sizes, colors, is_new, is_best_seller, is_active)
    values (v_name, v_desc, v_cat, v_price, v_orig, v_images, v_sizes, v_colors,
            coalesce((p_product->>'is_new')::boolean, false),
            coalesce((p_product->>'is_best_seller')::boolean, false),
            coalesce((p_product->>'is_active')::boolean, true))
    returning id into v_id;
  else
    update public.products
    set name = v_name, description = v_desc, category_slug = v_cat, price = v_price,
        original_price = v_orig, images = v_images, sizes = v_sizes, colors = v_colors,
        is_new = coalesce((p_product->>'is_new')::boolean, false),
        is_best_seller = coalesce((p_product->>'is_best_seller')::boolean, false),
        is_active = coalesce((p_product->>'is_active')::boolean, true)
    where id = p_id
    returning id into v_id;
    if v_id is null then
      raise exception 'Product not found.';
    end if;
  end if;

  -- Stock: poori list replace hoti hai (khaali list = stock track nahi)
  delete from public.inventory where product_id = v_id;
  if jsonb_typeof(coalesce(p_inventory, '[]'::jsonb)) <> 'array' then
    raise exception 'Invalid stock data.';
  end if;

  for v_row in select value from jsonb_array_elements(coalesce(p_inventory, '[]'::jsonb)) loop
    v_size := coalesce(btrim(v_row->>'size'), '');
    begin
      v_qty := (v_row->>'quantity')::int;
    exception when others then
      raise exception 'Stock must be a whole number.';
    end;
    if v_qty is null or v_qty < 0 or v_qty > 100000 then
      raise exception 'Stock must be between 0 and 100000.';
    end if;

    if cardinality(v_sizes) > 0 then
      if not (v_size = any (v_sizes)) then
        raise exception 'Stock was given for an unknown size.';
      end if;
    elsif v_size <> '' then
      raise exception 'Stock was given for an unknown size.';
    end if;

    if v_size = any (v_seen) then
      raise exception 'Duplicate stock entry for a size.';
    end if;
    v_seen := v_seen || v_size;

    insert into public.inventory (product_id, size, quantity) values (v_id, v_size, v_qty);
  end loop;

  return v_id;
end;
$$;

-- Admin functions: sirf logged-in users call kar sakte hain (andar is_admin() bhi check hota hai)
revoke all on function public.admin_update_order(uuid, text, text) from public;
revoke all on function public.admin_dashboard_stats() from public;
revoke all on function public.admin_save_product(uuid, jsonb, jsonb) from public;
grant execute on function public.admin_update_order(uuid, text, text) to authenticated;
grant execute on function public.admin_dashboard_stats() to authenticated;
grant execute on function public.admin_save_product(uuid, jsonb, jsonb) to authenticated;