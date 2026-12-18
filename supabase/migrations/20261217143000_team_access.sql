begin;
alter table public.restaurants
  add column team_digest text,
  add column team_version uuid not null default gen_random_uuid();
revoke select(team_digest,team_version),update(team_digest,team_version) on public.restaurants from public,anon,authenticated;
grant select(team_digest,team_version),update(team_digest,team_version) on public.restaurants to service_role;
create function public.reset_team_access() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
  if new.session_version is distinct from old.session_version then
    new.team_digest := null;
    new.team_version := pg_catalog.gen_random_uuid();
  end if;
  return new;
end $$;
revoke all on function public.reset_team_access() from public,anon,authenticated;
create trigger clear_team_access before update of session_version on public.restaurants
for each row execute function public.reset_team_access();
commit;
