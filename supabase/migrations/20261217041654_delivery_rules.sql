alter table public.restaurants
 add column delivery_fee integer not null default 0 check(delivery_fee between 0 and 9999999),
 add column delivery_minimum integer not null default 0 check(delivery_minimum between 0 and 9999999),
 add column delivery_free integer check(delivery_free between delivery_minimum and 9999999),
 add column delivery_zones text not null default '' check(length(delivery_zones)<=3000),
 add column delivery_revision uuid;

alter table public.orders
 add column delivery_fee integer check(delivery_fee between 0 and 9999999),
 add column delivery_postal text check(length(delivery_postal)<=16),
 add column delivery_revision uuid;

-- Serialize changes to delivery terms with the final checkout check.
create function public.check_delivery_revision() returns trigger
language plpgsql set search_path='' as $$
declare current_revision uuid;
begin
 select delivery_revision into current_revision from public.restaurants
 where id=new.restaurant_id for share;
 if current_revision is distinct from new.delivery_revision then
   raise sqlstate 'PT409' using message='delivery_changed';
 end if;
 return new;
end $$;
revoke all on function public.check_delivery_revision() from public,anon,authenticated;
create trigger delivery_revision before insert on public.orders
for each row when (new.fulfilment='delivery') execute function public.check_delivery_revision();
notify pgrst,'reload schema';
