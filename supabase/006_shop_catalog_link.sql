-- Link from a bot product to its page on shop.peza.africa.
--
-- Written only by the shop's catalog sync (peza-africa, /api/cron/bot-catalog)
-- through the service_role key: the shop product id while that page is publicly
-- visible (seller approved by the shop, product available), otherwise null.
-- The bot reads it to send https://shop.peza.africa/product/<id> links.
-- service_role already has select/update on bot_products (005).
--
-- NOT yet applied to the live project (omcqiterzqphavtfxhns).

alter table if exists bot_products
  add column if not exists shop_product_id integer;
