-- Server access for the WhatsApp bot, retry-queue cron and live tracking.
--
-- These tables were created with plain SQL, and this project's API roles had
-- no privileges on them (service_role couldn't even use the public schema),
-- so every server request failed with 403. The server routes now use
-- SUPABASE_SERVICE_ROLE_KEY via lib/supabase-server.ts; this grants that role
-- what it needs.
--
-- The public anon key is deliberately NOT granted anything here: it is shipped
-- to browsers, and these tables hold customers' phone numbers and addresses.
--
-- Already applied to the live project (omcqiterzqphavtfxhns) on 2026-12-07.

grant usage on schema public to service_role;

grant select, insert, update, delete on table
  public.bot_orders,
  public.bot_products,
  public.businesses,
  public.customers,
  public.conversations,
  public.delivery_locations,
  public.group_buys,
  public.group_buy_participants,
  public.message_retry_queue,
  public.reward_payouts,
  public.support_escalations
  to service_role;

grant usage, select on sequence public.delivery_locations_id_seq to service_role;
