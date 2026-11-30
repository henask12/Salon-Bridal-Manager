-- Salon & Bridal Manager: database setup for Supabase.
-- Run this whole file once in: Supabase dashboard -> SQL Editor -> New query -> Run.

-- 1. People who can sign in --------------------------------------------------
create table if not exists public.profiles (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  name       text not null default '',
  role       text not null default 'staff' check (role in ('owner','staff')),
  created_at timestamptz not null default now()
);

-- 2. All business records (services, sales, rentals, expenses, settings...) ---
-- One row per record. `collection` says what kind it is, `data` holds the record.
create table if not exists public.docs (
  collection text not null,
  id         text not null,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid(),
  primary key (collection, id)
);
create index if not exists docs_collection_idx on public.docs (collection);

create or replace function public.touch_doc() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end $$;

drop trigger if exists docs_touch on public.docs;
create trigger docs_touch before insert or update on public.docs
  for each row execute function public.touch_doc();

-- 3. The FIRST person created becomes the owner; everyone after is staff -------
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (user_id, name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    case when exists (select 1 from public.profiles) then 'staff' else 'owner' end
  );
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.profiles where user_id = auth.uid()
$$;

-- 4. Who may do what ------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.docs     enable row level security;

drop policy if exists profiles_read   on public.profiles;
drop policy if exists profiles_update on public.profiles;
create policy profiles_read on public.profiles
  for select to authenticated using (true);
create policy profiles_update on public.profiles
  for update to authenticated
  using (public.my_role() = 'owner') with check (public.my_role() = 'owner');

drop policy if exists docs_select on public.docs;
drop policy if exists docs_insert on public.docs;
drop policy if exists docs_update on public.docs;
drop policy if exists docs_delete on public.docs;

-- Owner: everything.
-- Staff: can read everything except expenses, and can only write the records
-- needed to sell, book and run rentals.
create policy docs_select on public.docs
  for select to authenticated using (
    public.my_role() = 'owner'
    or (public.my_role() = 'staff' and collection <> 'expenses')
  );

create policy docs_insert on public.docs
  for insert to authenticated with check (
    public.my_role() = 'owner'
    or (public.my_role() = 'staff'
        and collection in ('sales','bookings','rentals','supplies','products'))
  );

create policy docs_update on public.docs
  for update to authenticated
  using (
    public.my_role() = 'owner'
    or (public.my_role() = 'staff'
        and collection in ('sales','bookings','rentals','supplies','products'))
  )
  with check (
    public.my_role() = 'owner'
    or (public.my_role() = 'staff'
        and collection in ('sales','bookings','rentals','supplies','products'))
  );

create policy docs_delete on public.docs
  for delete to authenticated using (
    public.my_role() = 'owner'
    or (public.my_role() = 'staff' and collection in ('sales','bookings','rentals'))
  );

-- 5. Live updates between phones ------------------------------------------------
alter publication supabase_realtime add table public.docs;
