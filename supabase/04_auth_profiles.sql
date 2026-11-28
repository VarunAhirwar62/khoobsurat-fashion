-- ========== Auth, profiles, order history ==========
grant usage on schema public to anon, authenticated;
grant select on public.profiles to authenticated;
grant select on public.orders, public.order_items to authenticated;

-- Signup par profile ban jaye (naam + valid phone). Role hamesha 'customer'.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    left(btrim(coalesce(new.raw_user_meta_data->>'full_name', '')), 80),
    case when (new.raw_user_meta_data->>'phone') ~ '^[6-9][0-9]{9}$'
         then new.raw_user_meta_data->>'phone' else null end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Customer apna naam/phone yahin se badalta hai. Role KABHI nahi.
create or replace function public.update_my_profile(p_full_name text, p_phone text default null)
returns void
language plpgsql security definer
set search_path = public
as $$
declare
  v_name text := btrim(coalesce(p_full_name, ''));
  v_phone text := nullif(regexp_replace(coalesce(p_phone, ''), '[\s-]', '', 'g'), '');
begin
  if auth.uid() is null then
    raise exception 'Please log in first.';
  end if;
  if char_length(v_name) < 2 or char_length(v_name) > 80 then
    raise exception 'Please enter your full name.';
  end if;
  if v_phone is not null and char_length(v_phone) > 10 then
    v_phone := regexp_replace(v_phone, '^(\+91|91|0)', '');
  end if;
  if v_phone is not null and v_phone !~ '^[6-9][0-9]{9}$' then
    raise exception 'Please enter a valid 10-digit mobile number.';
  end if;

  insert into public.profiles (id, full_name, phone)
  values (auth.uid(), v_name, v_phone)
  on conflict (id) do update set full_name = excluded.full_name, phone = excluded.phone;
end;
$$;

-- Guest orders (same CONFIRMED email) ko account se jodta hai
create or replace function public.claim_my_guest_orders()
returns int
language plpgsql security definer
set search_path = public
as $$
declare
  v_email text;
  v_count int;
begin
  if auth.uid() is null then
    return 0;
  end if;

  select lower(email) into v_email
  from auth.users
  where id = auth.uid() and email_confirmed_at is not null;

  if v_email is null then
    return 0;
  end if;

  update public.orders
  set user_id = auth.uid()
  where user_id is null and lower(customer_email) = v_email;

  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

revoke all on function public.update_my_profile(text, text) from public;
revoke all on function public.claim_my_guest_orders() from public;
grant execute on function public.update_my_profile(text, text) to authenticated;
grant execute on function public.claim_my_guest_orders() to authenticated;