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
  category text,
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

-- Menu items — full Seaside menu
insert into menu_items (name_en, name_ar, price, category, has_milk_option, available) values
-- HOT COFFEE
('French Coffee', 'قهوة فرنسية', 60, 'hot_coffee', false, true),
('Turkish Coffee', 'قهوة تركية', 50, 'hot_coffee', false, true),
('Turkish Coffee Herbs', 'قهوة تركية بالأعشاب', 50, 'hot_coffee', false, true),
('Americano', 'أمريكانو', 75, 'hot_coffee', false, true),
('Cappuccino', 'كابتشينو', 100, 'hot_coffee', true, true),
('Cortado', 'كورتادو', 75, 'hot_coffee', true, true),
('Espresso Macchiato', 'إسبريسو ماكياتو', 65, 'hot_coffee', false, true),
('Espresso', 'إسبريسو', 65, 'hot_coffee', false, true),
('Flat White', 'فلات وايت', 90, 'hot_coffee', true, true),
('Coffee Latte', 'قهوة لاتيه', 100, 'hot_coffee', true, true),
('Caramel Latte', 'لاتيه كراميل', 130, 'hot_coffee', true, true),
('Caramel Macchiato', 'كراميل ماكياتو', 130, 'hot_coffee', true, true),
('Hazelnut Latte', 'لاتيه بالبندق', 130, 'hot_coffee', true, true),
('Lotus Latte', 'لاتيه لوتس', 130, 'hot_coffee', true, true),
('Salted Caramel Latte', 'لاتيه كراميل مالح', 130, 'hot_coffee', true, true),
('Spanish Latte', 'لاتيه إسباني', 130, 'hot_coffee', true, true),
('Vanilla Latte', 'لاتيه فانيليا', 130, 'hot_coffee', true, true),
('Pistachio Latte', 'لاتيه فستق', 130, 'hot_coffee', true, true),
-- HOT & ICED CHOCOLATE
('Hot Chocolate', 'شوكولاتة ساخنة', 120, 'chocolate', false, true),
('White Hot Chocolate', 'شوكولاتة بيضاء ساخنة', 120, 'chocolate', false, true),
('Iced Chocolate', 'شوكولاتة باردة', 120, 'chocolate', false, true),
('Iced White Chocolate', 'شوكولاتة بيضاء باردة', 120, 'chocolate', false, true),
-- MOCHA
('Coffee Mocha', 'موكا قهوة', 130, 'mocha', false, true),
('White Mocha', 'موكا أبيض', 130, 'mocha', false, true),
-- TEA
('Black Tea', 'شاي أسود', 35, 'tea', false, true),
('Earl Grey', 'إيرل غراي', 40, 'tea', false, true),
('Green Tea', 'شاي أخضر', 50, 'tea', false, true),
('Tea Milk', 'شاي بالحليب', 50, 'tea', true, true),
-- WATER & SOFT DRINKS
('Water', 'ماء', 25, 'soft_drinks', false, true),
('Pepsi', 'بيبسي', 35, 'soft_drinks', false, true),
-- MOJITO
('Blueberry Mojito', 'موهيتو توت أزرق', 85, 'mojito', false, true),
('Classic Mojito', 'موهيتو كلاسيك', 95, 'mojito', false, true),
('Mix Berries Mojito', 'موهيتو توت مشكل', 95, 'mojito', false, true),
('Passion Mojito', 'موهيتو باشن', 95, 'mojito', false, true),
('Peach Mojito', 'موهيتو خوخ', 95, 'mojito', false, true),
('Strawberry Mojito', 'موهيتو فراولة', 95, 'mojito', false, true),
('Raspberry Mojito', 'موهيتو توت', 95, 'mojito', false, true),
-- FRAPPE
('Caramel Frappe', 'فرابيه كراميل', 130, 'frappe', false, true),
('Coffee Frappe', 'فرابيه قهوة', 130, 'frappe', false, true),
('Mocha Frappe', 'فرابيه موكا', 130, 'frappe', false, true),
('White Mocha Frappe', 'فرابيه موكا أبيض', 130, 'frappe', false, true),
('Spanish Frappe', 'فرابيه إسباني', 130, 'frappe', false, true),
('Pistachio Frappe', 'فرابيه فستق', 130, 'frappe', false, true),
('Vanilla Frappe', 'فرابيه فانيليا', 130, 'frappe', false, true),
-- MILK BLEND
('Caramel Milk Blend', 'ميلك بليند كراميل', 140, 'milk_blend', false, true),
('Chocolate Milk Blend', 'ميلك بليند شوكولاتة', 140, 'milk_blend', false, true),
('Coconut Milk Blend', 'ميلك بليند جوز الهند', 140, 'milk_blend', false, true),
('Lotus Milk Blend', 'ميلك بليند لوتس', 140, 'milk_blend', false, true),
('Mix Berries Milk Blend', 'ميلك بليند توت مشكل', 140, 'milk_blend', false, true),
('Pistachio Milk Blend', 'ميلك بليند فستق', 140, 'milk_blend', false, true),
-- ICED COFFEE
('Ice Mocha', 'موكا مثلج', 130, 'iced_coffee', false, true),
('Ice White Mocha', 'موكا أبيض مثلج', 130, 'iced_coffee', false, true),
('Ice Americano', 'أمريكانو مثلج', 90, 'iced_coffee', false, true),
('Ice Caramel Latte', 'لاتيه كراميل مثلج', 130, 'iced_coffee', true, true),
('Ice Caramel Macchiato', 'كراميل ماكياتو مثلج', 130, 'iced_coffee', true, true),
('Ice Hazelnut Latte', 'لاتيه بندق مثلج', 130, 'iced_coffee', true, true),
('Ice Latte', 'لاتيه مثلج', 130, 'iced_coffee', true, true),
('Ice Lotus Latte', 'لاتيه لوتس مثلج', 130, 'iced_coffee', true, true),
('Ice Salted Caramel Latte', 'لاتيه كراميل مالح مثلج', 130, 'iced_coffee', true, true),
('Ice Spanish Latte', 'لاتيه إسباني مثلج', 130, 'iced_coffee', true, true),
('Ice Vanilla Latte', 'لاتيه فانيليا مثلج', 130, 'iced_coffee', true, true),
('Iced Pistachio Latte', 'لاتيه فستق مثلج', 130, 'iced_coffee', true, true),
-- ICED & SOFT DRINKS
('Red Bull', 'ريد بول', 80, 'iced_soft_drinks', false, true),
('Red Bull Coconut', 'ريد بول جوز الهند', 80, 'iced_soft_drinks', false, true),
('Red Bull Peach', 'ريد بول خوخ', 80, 'iced_soft_drinks', false, true),
('Red Bull Watermelon', 'ريد بول بطيخ', 80, 'iced_soft_drinks', false, true),
('Guava Juice', 'عصير جوافة', 60, 'iced_soft_drinks', false, true),
('Strawberry Juice', 'عصير فراولة', 70, 'iced_soft_drinks', false, true),
('Orange Juice', 'عصير برتقال', 55, 'iced_soft_drinks', false, true),
('Mango Juice', 'عصير مانجو', 70, 'iced_soft_drinks', false, true),
-- MATCHA
('Pistachio Blended Matcha', 'ماتشا بليند فستق', 140, 'matcha', false, true),
('Ice White Mocha Matcha', 'ماتشا موكا أبيض مثلج', 140, 'matcha', false, true),
('Strawberry Blended Matcha', 'ماتشا بليند فراولة', 140, 'matcha', false, true),
('Hot Matcha Latte', 'ماتشا لاتيه ساخن', 140, 'matcha', true, true),
('Classic Matcha Latte', 'ماتشا لاتيه كلاسيك', 130, 'matcha', true, true);
