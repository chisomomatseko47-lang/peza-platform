-- Live delivery tracking (Uber/Yango-style) for WhatsApp orders.
--
-- Flow:
--   1. Merchant marks an order ready and dispatches a rider from
--      peza.africa/dashboard (name + WhatsApp number).
--   2. The rider gets a private link  peza.africa/rider/<rider_token>
--      which streams their phone's GPS position into delivery_locations.
--   3. The customer gets a public link peza.africa/track/<tracking_token>
--      showing the rider moving on a live map, with ETA and status.
--
-- Tokens are random and unguessable; they are the only thing that grants
-- access to an order's tracking page / rider controls.
--
-- Apply in the Supabase SQL editor (or `supabase db push`).

create extension if not exists "pgcrypto";

alter table bot_orders
  add column if not exists tracking_token text unique
    default replace(gen_random_uuid()::text, '-', ''),
  add column if not exists rider_token text unique,
  add column if not exists rider_name text,
  add column if not exists rider_phone text,
  add column if not exists dropoff_lat double precision,
  add column if not exists dropoff_lng double precision,
  add column if not exists dispatched_at timestamptz,
  add column if not exists picked_up_at timestamptz,
  add column if not exists delivered_at timestamptz;

-- Backfill tokens for orders created before this migration.
update bot_orders
set tracking_token = replace(gen_random_uuid()::text, '-', '')
where tracking_token is null;

-- Optional pickup point for each shop (used as the map's start pin).
alter table businesses
  add column if not exists lat double precision,
  add column if not exists lng double precision;

-- GPS breadcrumbs sent by the rider's phone.
create table if not exists delivery_locations (
  id bigserial primary key,
  order_id uuid not null references bot_orders(id) on delete cascade,
  lat double precision not null,
  lng double precision not null,
  heading double precision,
  speed double precision,      -- metres / second, as reported by the phone
  accuracy double precision,   -- metres
  recorded_at timestamptz not null default now()
);
create index if not exists idx_delivery_locations_order_time
  on delivery_locations (order_id, recorded_at desc);

-- Keep the anon key away from raw GPS rows: all reads/writes go through the
-- /api/track and /api/rider routes, which check the token first. Those routes
-- use SUPABASE_SERVICE_ROLE_KEY (bypasses RLS). With RLS on and no policies,
-- the public anon key can't list riders' movements.
alter table delivery_locations enable row level security;
