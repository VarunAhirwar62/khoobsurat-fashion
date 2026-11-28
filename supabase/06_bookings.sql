-- ========== Step 6: appointment bookings ==========
create sequence if not exists public.booking_ref_seq;

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_ref text not null unique,
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  preferred_date date not null,
  category_slug text,
  requirement text not null,
  status text not null default 'new'
    check (status in ('new', 'confirmed', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);
create index if not exists bookings_phone_idx on public.bookings (customer_phone, created_at);
create index if not exists bookings_user_idx on public.bookings (user_id);

alter table public.bookings enable row level security;
revoke all on public.bookings from anon, authenticated;
grant select, update on public.bookings to authenticated;

drop policy if exists "bookings_read_own_or_admin" on public.bookings;
create policy "bookings_read_own_or_admin" on public.bookings
  for select to authenticated using (user_id = auth.uid() or public.is_admin());

drop policy if exists "bookings_admin_update" on public.bookings;
create policy "bookings_admin_update" on public.bookings
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- Booking SIRF is function se bante hain (browser seedha insert nahi kar sakta)
create or replace function public.create_booking(
  p_name text,
  p_phone text,
  p_date date,
  p_category text default null,
  p_requirement text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text := btrim(coalesce(p_name, ''));
  v_phone text := regexp_replace(coalesce(p_phone, ''), '[\s-]', '', 'g');
  v_cat text := nullif(btrim(coalesce(p_category, '')), '');
  v_req text := btrim(coalesce(p_requirement, ''));
  v_today date := (now() at time zone 'Asia/Kolkata')::date;
  v_recent int;
  v_ref text;
  v_id uuid;
begin
  if char_length(v_name) < 2 or char_length(v_name) > 80 then
    raise exception 'Please enter your full name.';
  end if;

  if char_length(v_phone) > 10 then
    v_phone := regexp_replace(v_phone, '^(\+91|91|0)', '');
  end if;
  if v_phone !~ '^[6-9][0-9]{9}$' then
    raise exception 'Please enter a valid 10-digit mobile number.';
  end if;

  if p_date is null or p_date < v_today or p_date > v_today + 60 then
    raise exception 'Please choose a date within the next 60 days.';
  end if;

  if v_cat is not null and v_cat !~ '^[a-z0-9]+(-[a-z0-9]+)*$' then
    raise exception 'Please choose a valid category.';
  end if;

  if char_length(v_req) < 5 or char_length(v_req) > 500 then
    raise exception 'Please tell us what you are looking for (5 to 500 characters).';
  end if;

  select count(*) into v_recent from public.bookings
  where customer_phone = v_phone and created_at > now() - interval '1 hour';
  if v_recent >= 3 then
    raise exception 'Too many requests from this number. Please contact us on WhatsApp.';
  end if;

  v_ref := 'AP' || to_char(now() at time zone 'Asia/Kolkata', 'YYMMDD') || '-'
           || lpad(nextval('public.booking_ref_seq')::text, 4, '0');

  insert into public.bookings (booking_ref, user_id, customer_name, customer_phone,
                               preferred_date, category_slug, requirement)
  values (v_ref, auth.uid(), v_name, v_phone, p_date, v_cat, v_req)
  returning id into v_id;

  return jsonb_build_object('booking_id', v_id, 'booking_ref', v_ref);
end;
$$;

revoke all on function public.create_booking(text, text, date, text, text) from public;
grant execute on function public.create_booking(text, text, date, text, text) to anon, authenticated;