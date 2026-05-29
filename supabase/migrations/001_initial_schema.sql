-- =============================================
-- Seaside Beach Café — Initial Schema
-- =============================================

-- Profiles (linked to auth.users)
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  must_change_password boolean not null default true,
  created_at timestamptz default now()
);

create or replace function handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, must_change_password)
  values (new.id, true);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- Umbrellas
create table umbrellas (
  id uuid primary key default gen_random_uuid(),
  number integer not null unique,
  active boolean not null default true,
  created_at timestamptz default now()
);

-- Menu items
create table menu_items (
  id uuid primary key default gen_random_uuid(),
  name_en text not null,
  name_ar text not null,
  price numeric(6,2) not null,
  has_milk_option boolean default false,
  available boolean default true,
  created_at timestamptz default now()
);

-- Orders
create table orders (
  id uuid primary key default gen_random_uuid(),
  umbrella_id uuid references umbrellas(id) not null,
  umbrella_number integer not null,
  customer_name text not null,
  customer_phone text not null,
  items jsonb not null,
  notes text,
  status text not null default 'pending' check (status in ('pending', 'done')),
  total_amount numeric(8,2),
  created_at timestamptz default now(),
  done_at timestamptz
);

-- App settings
create table app_settings (
  key text primary key,
  value text not null
);

-- =============================================
-- Row Level Security
-- =============================================

alter table profiles enable row level security;
alter table umbrellas enable row level security;
alter table menu_items enable row level security;
alter table orders enable row level security;
alter table app_settings enable row level security;

-- profiles: authenticated users can read/update their own row
create policy "Users can view own profile"
  on profiles for select
  to authenticated
  using (auth.uid() = id);

create policy "Users can update own profile"
  on profiles for update
  to authenticated
  using (auth.uid() = id);

-- umbrellas: public can see active ones; authenticated users see all and can insert/update
create policy "Public can view active umbrellas"
  on umbrellas for select
  to anon
  using (active = true);

create policy "Authenticated can view all umbrellas"
  on umbrellas for select
  to authenticated
  using (true);

create policy "Authenticated can insert umbrellas"
  on umbrellas for insert
  to authenticated
  with check (true);

create policy "Authenticated can update umbrellas"
  on umbrellas for update
  to authenticated
  using (true);

-- menu_items: public SELECT, authenticated INSERT/UPDATE/DELETE
create policy "Public can view menu items"
  on menu_items for select
  to anon, authenticated
  using (true);

create policy "Authenticated can insert menu items"
  on menu_items for insert
  to authenticated
  with check (true);

create policy "Authenticated can update menu items"
  on menu_items for update
  to authenticated
  using (true);

create policy "Authenticated can delete menu items"
  on menu_items for delete
  to authenticated
  using (true);

-- orders: public INSERT and SELECT; authenticated UPDATE
create policy "Anyone can place orders"
  on orders for insert
  to anon, authenticated
  with check (true);

create policy "Anon can view orders"
  on orders for select
  to anon
  using (true);

create policy "Authenticated can view orders"
  on orders for select
  to authenticated
  using (true);

create policy "Authenticated can update orders"
  on orders for update
  to authenticated
  using (true);

-- app_settings: authenticated SELECT and UPDATE only
create policy "Authenticated can view settings"
  on app_settings for select
  to authenticated
  using (true);

create policy "Authenticated can update settings"
  on app_settings for update
  to authenticated
  using (true);

-- =============================================
-- Seed Data
-- =============================================

-- Default worker PIN
insert into app_settings (key, value) values ('worker_pin', '1234');

-- Menu items (8 items)
insert into menu_items (name_en, name_ar, price, has_milk_option, available) values
  ('Espresso',          'إسبريسو',           25.00, false, true),
  ('Latte',             'لاتيه',              45.00, true,  true),
  ('Cappuccino',        'كابتشينو',           45.00, true,  true),
  ('Americano',         'أمريكانو',           35.00, false, true),
  ('Cold Brew',         'كولد برو',           55.00, false, true),
  ('Matcha Latte',      'ماتشا لاتيه',        55.00, true,  true),
  ('Fresh Orange Juice','عصير برتقال طازج',   50.00, false, true),
  ('Water',             'مياه',               15.00, false, true);
