begin;
create table public.billing_test_history(
 event_id text primary key,
 restaurant_id text not null references public.billing_test_customers(restaurant_id),
 event_kind text not null check(event_kind in ('failed','cancelled','scheduled','resumed','partial','refunded','paid')),
 occurred_at timestamptz not null
);
create index billing_test_timeline on public.billing_test_history(restaurant_id, occurred_at desc);
alter table public.billing_test_history enable row level security;
revoke all on public.billing_test_history from public,anon,authenticated;
grant select,insert on public.billing_test_history to service_role;
create function public.note_billing_event(eid text,customer text,kind text,stamp timestamptz)
returns boolean language plpgsql security invoker set search_path='' as $$
begin
 insert into public.billing_test_history(event_id,restaurant_id,event_kind,occurred_at)
 select eid,restaurant_id,kind,stamp from public.billing_test_customers where customer_id=customer
 on conflict(event_id) do nothing;
 return found;
end $$;
revoke execute on function public.note_billing_event(text,text,text,timestamptz) from public,anon,authenticated;
grant execute on function public.note_billing_event(text,text,text,timestamptz) to service_role;
commit;
