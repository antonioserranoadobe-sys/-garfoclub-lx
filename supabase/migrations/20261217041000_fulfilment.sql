alter table public.restaurants
 add column takeaway_open boolean not null default true,
 add column delivery_open boolean not null default false,
 add column takeaway_minutes integer not null default 30 check(takeaway_minutes between 1 and 360),
 add column delivery_minutes integer not null default 40 check(delivery_minutes between 1 and 360);

alter table public.orders
 add column fulfilment text check(fulfilment in ('takeaway','delivery')),
 add column delivery_address text,
 add column estimated_at timestamptz,
 add column quoted_minutes integer,
 add constraint fulfilment_details check (
   (fulfilment is null or table_number is null) and
   case when fulfilment='delivery' and status is distinct from 'Archived'
     then coalesce(length(trim(delivery_address)),0) between 5 and 250
     else delivery_address is null end
 );

create function public.set_order_estimate() returns trigger
language plpgsql set search_path='' as $$
declare available boolean; minutes integer;
begin
 if new.fulfilment is null and new.status='Pending' and new.item_title like '[takeaway] %' then
   new.fulfilment:='takeaway';
 end if;
 if new.fulfilment is null then return new; end if;
 select case when new.fulfilment='delivery' then delivery_open else takeaway_open end,
        case when new.fulfilment='delivery' then delivery_minutes else takeaway_minutes end
 into available,minutes from public.restaurants where id=new.restaurant_id for share;
 if available is not true or (new.quoted_minutes is not null and minutes<>new.quoted_minutes) then
   raise sqlstate 'PT409' using message='service_changed';
 end if;
 new.quoted_minutes:=minutes;
 new.estimated_at:=new.created_at + minutes * interval '1 minute';
 return new;
end $$;
revoke all on function public.set_order_estimate() from public,anon,authenticated;
create trigger order_estimate before insert on public.orders
for each row execute function public.set_order_estimate();
notify pgrst,'reload schema';
