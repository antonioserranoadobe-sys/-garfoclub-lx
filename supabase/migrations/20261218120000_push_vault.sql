begin;
-- Persist one VAPID key pair per database using encrypted Vault storage.
-- Only the existing trusted backend service role can call this function.
create function public.push_vapid_config(candidate jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog,vault as $$
declare current_config jsonb;
begin
 perform pg_advisory_xact_lock(hashtextextended('theyep-push-vapid-v1',0));
 select decrypted_secret::jsonb into current_config from vault.decrypted_secrets
  where name='theyep-push-vapid-v1';
 if current_config is not null then return current_config; end if;
 if candidate is null or candidate->>'publicKey' !~ '^[A-Za-z0-9_-]{87}$' or
    candidate->>'privateKey' !~ '^[A-Za-z0-9_-]{43}$' or
    candidate->>'cronSecret' !~ '^[A-Za-z0-9_-]{43}$' or
    candidate->>'publicKey' is null or candidate->>'privateKey' is null or candidate->>'cronSecret' is null then
   raise exception 'Invalid push config';
 end if;
 perform vault.create_secret(candidate::text,'theyep-push-vapid-v1','TheYep server-only push signing keys');
 return candidate;
end $$;
revoke all on function public.push_vapid_config(jsonb) from public,anon,authenticated;
grant execute on function public.push_vapid_config(jsonb) to service_role;
commit;
