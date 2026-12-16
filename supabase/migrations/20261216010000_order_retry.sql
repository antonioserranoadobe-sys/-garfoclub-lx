-- Existing receipts, messages and rewards need no backfill.
alter table public.orders
  add column request_key text,
  add column request_digest text,
  add constraint order_request_pair check ((request_key is null) = (request_digest is null));
create unique index orders_request_once on public.orders (restaurant_id, request_key)
  where request_key is not null;
