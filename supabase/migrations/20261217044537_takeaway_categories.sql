alter table public.items
 add column takeaway_group text not null default 'other' check(length(takeaway_group) between 1 and 67),
 add column alcoholic boolean not null default false;
alter table public.restaurants
 add column alcohol_zone text,
 add column alcohol_start text,
 add column alcohol_end text,
 add constraint alcohol_window check (
  (alcohol_start is null and alcohol_end is null) or
  (alcohol_zone is not null and alcohol_start is not null and alcohol_end is not null
   and alcohol_start ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
   and alcohol_end ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' and alcohol_start<>alcohol_end));
alter table public.orders add column contains_alcohol boolean not null default false;

-- Run after order_estimate, using the locked restaurant settings and actual ETA.
create function public.check_alcohol_window() returns trigger
language plpgsql set search_path='' as $$
declare zone_name text; starts time; ends time; placed timestamp; arrival timestamp; opening timestamp; closing timestamp;
begin
 select alcohol_zone,alcohol_start::time,alcohol_end::time into zone_name,starts,ends
 from public.restaurants where id=new.restaurant_id for share;
 placed:=new.created_at at time zone zone_name;
 arrival:=new.estimated_at at time zone zone_name;
 opening:=placed::date+starts;
 closing:=placed::date+ends;
 if ends<starts then
   if placed::time<ends then opening:=opening-interval '1 day';
   else closing:=closing+interval '1 day'; end if;
 end if;
 if (placed>=opening and placed<closing and arrival>=opening and arrival<closing) is not true then
   raise sqlstate 'PT409' using message='alcohol_window_closed';
 end if;
 return new;
end $$;
revoke all on function public.check_alcohol_window() from public,anon,authenticated;
create trigger verify_alcohol_window before insert on public.orders
 for each row when (new.fulfilment='delivery' and new.contains_alcohol)
 execute function public.check_alcohol_window();
notify pgrst,'reload schema';

-- Categorize only known existing takeaway entries. Preserve all menu content.
update public.items as i set takeaway_group=m.group_key
from (values
 ('coca cola','soft'),('fanta','soft'),('sprite','soft'),
 ('hamburger bacon & cheddar','burgers'),('hamburger classic','burgers'),
 ('hamburger gourmet carbonara','burgers'),('pinsa romana','pizza'),
 ('crocchette salsiccia e patate 1','fried'),('nuggets special 7 pezzi','fried'),
 ('polpetta di pulled pork 1','fried'),('polpette di bollito 3','fried'),
 ('polpette di melanzana e provola 3 pezzi','fried'),('rustico salentino','fried'),
 ('salsina extra','custom:Extra')
) as m(dish,group_key)
where i.category='takeaway' and lower(trim(i.title))=m.dish and i.takeaway_group='other';
