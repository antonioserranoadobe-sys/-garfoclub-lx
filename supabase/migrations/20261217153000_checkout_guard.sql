begin;
alter table public.billing_test_customers
  add column checkout_until bigint not null default 0,
  add column checkout_fingerprint text,
  add constraint checkout_guard_valid check (
    (checkout_until=0 and checkout_fingerprint is null) or
    (checkout_until>0 and checkout_fingerprint is not null and checkout_fingerprint ~ '^[0-9a-f]{64}$')
  );
revoke all on public.billing_test_customers from public,anon,authenticated;
grant update(checkout_until,checkout_fingerprint) on public.billing_test_customers to service_role;
commit;
