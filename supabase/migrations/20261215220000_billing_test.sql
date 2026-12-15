begin;
create table public.billing_test_customers (
  restaurant_id text primary key references public.restaurants(id),
  customer_id text unique not null,
  created_at timestamptz not null default now()
);
alter table public.billing_test_customers enable row level security;
revoke all on public.billing_test_customers from public,anon,authenticated;
grant select,insert on public.billing_test_customers to service_role;
commit;
