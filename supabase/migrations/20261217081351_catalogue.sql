alter table public.items add column catalogue jsonb;
alter table public.restaurants add column route_origin text, add column route_limit integer check(route_limit between 1 and 500000);
create or replace function public.vip_action(rid text, cid uuid, operation text, item uuid, note text)
returns integer language plpgsql security invoker set search_path='' as $$
declare c public.clients; i public.items; prize integer;
begin
  select * into strict c from public.clients where restaurant_id=rid and id=cid for update;
  if operation='draw' then
    if c.last_draw >= current_date then raise exception 'Draw unavailable'; end if;
    prize:=5+floor(random()*15)::int;
    update public.clients set last_draw=current_date,points=coalesce(points,0)+prize where id=cid;
    return prize;
  end if;
  select * into strict i from public.items where restaurant_id=rid and id=item for share;
  if operation='bonus' and (case when i.catalogue is null then i.category='bonus' else (i.catalogue->'menus') ? 'bonus' and not (i.catalogue->>'paused')::boolean end) and i.points_required>0 and c.points>=i.points_required then
    update public.clients set points=points-i.points_required where id=cid;
    insert into public.orders(restaurant_id,client_qr,client_name,item_title,price,status)
      values(rid,c.qr_code,c.full_name,'BONUS: '||i.title,0,'Active at Cashier');
  elsif operation='lunch' and i.category='lunch_today' then
    if c.lunch_stamps>=5 then
      update public.clients set lunch_stamps=lunch_stamps-5 where id=cid;
      i.price:=0;
    end if;
    insert into public.orders(restaurant_id,client_qr,client_name,item_title,price,status)
      values(rid,c.qr_code,c.full_name,note,i.price,'Pending');
  else raise exception 'Unavailable'; end if;
  return 0;
end $$;
notify pgrst,'reload schema';
