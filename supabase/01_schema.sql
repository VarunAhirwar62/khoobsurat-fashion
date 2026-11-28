-- ========== KHOOBSURAT FASHION: tables + security ==========

-- Profiles (customer / admin role)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

-- Products
create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  category_slug text not null,
  price numeric(10,2) check (price is null or price >= 0),
  original_price numeric(10,2) check (original_price is null or original_price >= 0),
  images text[] not null default '{}',
  sizes text[] not null default '{}',
  colors jsonb not null default '[]' check (jsonb_typeof(colors) = 'array'),
  is_new boolean not null default false,
  is_best_seller boolean not null default false,
  is_active boolean not null default true,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

-- Shop settings (sirf 1 row). Shipping rules yahin se aate hain.
create table public.shop_settings (
  id boolean primary key default true check (id),
  flat_shipping_charge numeric(10,2) not null default 0 check (flat_shipping_charge >= 0),
  free_shipping_above numeric(10,2) check (free_shipping_above is null or free_shipping_above >= 0),
  online_payments_enabled boolean not null default false,
  allow_demo_orders boolean not null default false
);
insert into public.shop_settings default values;

-- Orders
create sequence public.order_number_seq;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  idempotency_key uuid unique,
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  shipping_address jsonb not null,
  subtotal numeric(10,2) not null check (subtotal >= 0),
  shipping_charge numeric(10,2) not null check (shipping_charge >= 0),
  total numeric(10,2) not null check (total >= 0),
  payment_method text not null check (payment_method in ('cod', 'online')),
  payment_status text not null default 'pending'
    check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  payment_ref text,
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  notes text,
  created_at timestamptz not null default now()
);
create index orders_user_idx on public.orders (user_id);
create index orders_phone_idx on public.orders (customer_phone, created_at);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  size text,
  color text,
  unit_price numeric(10,2) not null check (unit_price >= 0),
  quantity int not null check (quantity between 1 and 10),
  line_total numeric(10,2) not null check (line_total >= 0)
);
create index order_items_order_idx on public.order_items (order_id);

-- Helper: kya current user admin hai?
create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Naya user signup hone par profile apne aap ban jaye
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ========== Row Level Security ==========
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.shop_settings enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Profiles: sirf apna profile padh sakte ho. Role koi client se change nahi kar sakta.
create policy "profiles_read_own" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());
revoke insert, update, delete on public.profiles from anon, authenticated;

-- Products: sab active products dekh sakte hain, sirf admin badal sakta hai
create policy "products_public_read" on public.products
  for select to anon, authenticated using (is_active or public.is_admin());
create policy "products_admin_write" on public.products
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Shop settings: sab padh sakte hain (koi secret nahi), sirf admin update
create policy "settings_public_read" on public.shop_settings
  for select to anon, authenticated using (true);
create policy "settings_admin_update" on public.shop_settings
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- Orders: customer sirf apne orders padhe, admin sab. Insert SIRF create_order() se.
revoke all on public.orders, public.order_items from anon, authenticated;
grant select on public.orders, public.order_items to authenticated;
grant update on public.orders to authenticated;

create policy "orders_read_own_or_admin" on public.orders
  for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "orders_admin_update" on public.orders
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "order_items_read_own_or_admin" on public.order_items
  for select to authenticated using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())
    )
  );