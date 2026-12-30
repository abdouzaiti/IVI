-- IVI Outdoor Sports — Supabase PostgreSQL Schema (Updated with Wilaya & Baladia)
-- Paste and run this in your Supabase SQL Editor. Safe to run on an existing database
-- (existing orders and products are preserved).
-- Both tables keep Row Level Security (RLS) enabled with no public anon policies so
-- buying prices, margins, and customer orders stay accessible only through the
-- server using SUPABASE_SERVICE_ROLE_KEY.

create table if not exists public.ivi_products (
  id text primary key,
  name text not null,
  category text not null check (category in ('Run Tees', 'Outerwear')),
  image text not null,
  buying_price integer not null default 0 check (buying_price >= 0),
  selling_price integer not null default 0 check (selling_price >= 0),
  discount_percent integer not null default 0 check (discount_percent >= 0 and discount_percent <= 90),
  quantity integer not null default 0 check (quantity >= 0),
  currency text not null default 'DA',
  updated_at timestamptz not null default now(),
  updated_by text not null default 'system'
);

create table if not exists public.ivi_orders (
  id uuid primary key,
  ref text not null unique,
  customer_name text not null,
  customer_email text not null default '',
  customer_phone text not null default '',
  shipping_wilaya text not null default '',
  shipping_commune text not null default '',
  shipping_city text not null default '',
  delivery_type text not null default 'home' check (delivery_type in ('home', 'office')),
  items jsonb not null default '[]'::jsonb,
  subtotal integer not null default 0 check (subtotal >= 0),
  shipping integer not null default 0 check (shipping >= 0),
  total integer not null default 0 check (total >= 0),
  profit integer not null default 0,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  created_at timestamptz not null default now()
);

-- Safe migration for existing databases created before wilaya, baladia & delivery_type columns were added
alter table public.ivi_orders
  add column if not exists shipping_wilaya text not null default '',
  add column if not exists shipping_commune text not null default '',
  add column if not exists delivery_type text not null default 'home';

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'ivi_orders_delivery_type_check'
      and conrelid = 'public.ivi_orders'::regclass
  ) then
    alter table public.ivi_orders
      add constraint ivi_orders_delivery_type_check
      check (delivery_type in ('home', 'office'));
  end if;
end $$;

alter table public.ivi_orders
  alter column customer_email set default '',
  alter column shipping_city set default '';

create index if not exists ivi_orders_created_at_idx on public.ivi_orders (created_at desc);

alter table public.ivi_products enable row level security;
alter table public.ivi_orders enable row level security;

-- Seed the 6 initial IVI Outdoor Sports articles (safe to re-run).
insert into public.ivi_products (id, name, category, image, buying_price, selling_price, discount_percent, quantity, currency, updated_by)
values
  ('mosta-run-club-tee-white', 'Mosta Run Club Tee — White', 'Run Tees', '/whitefront.png', 1100, 2000, 0, 14, 'DA', 'system'),
  ('mosta-run-club-tee-black', 'Mosta Run Club Tee — Black', 'Run Tees', '/blackfront.png', 1100, 2000, 0, 10, 'DA', 'system'),
  ('mosta-run-club-tee-white-pink', 'Mosta Run Club Tee — White / Pink', 'Run Tees', '/whitepinkfront.png', 1100, 2000, 0, 8, 'DA', 'system'),
  ('mosta-run-club-tee-red', 'Mosta Run Club Tee — Marathon Red', 'Run Tees', '/redfront.png', 1000, 2000, 0, 12, 'DA', 'system'),
  ('mosta-run-club-tee-yellow', 'Mosta Run Club Tee — Montpellier Yellow', 'Run Tees', '/yellowfront.png', 1000, 2000, 0, 9, 'DA', 'system'),
  ('mosta-run-club-windbreaker-lime', 'Mosta Run Club Running Shell — Volt', 'Outerwear', '/jacketfront.png', 1350, 2000, 0, 6, 'DA', 'system')
on conflict (id) do nothing;

-- Force PostgREST to reload the updated schema immediately.
notify pgrst, 'reload schema';
