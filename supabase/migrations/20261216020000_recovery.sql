begin;
alter table public.clients add column session_version integer not null default 0, add column recovery_digest text unique;
alter table public.restaurants add column session_version integer not null default 0, add column recovery_digest text unique;
create function public.recover_account(merchant boolean, digest_key text, new_hash text)
returns boolean language plpgsql security invoker set search_path='' as $$
begin
  if length(digest_key)<>43 or new_hash is null or new_hash not like 'scrypt$%' then return false; end if;
  if merchant then
    update public.restaurants set staff_pin=new_hash, recovery_digest=null, session_version=session_version+1
      where recovery_digest=digest_key;
  else
    update public.clients set password=new_hash, recovery_digest=null, session_version=session_version+1
      where recovery_digest=digest_key;
  end if;
  return found;
end $$;
revoke execute on function public.recover_account(boolean,text,text) from public,anon,authenticated;
grant execute on function public.recover_account(boolean,text,text) to service_role;
commit;
