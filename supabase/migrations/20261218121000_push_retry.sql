begin;
-- Only the database scheduler sends retry requests. No credentials in its command.
create extension if not exists pg_net with schema extensions;
revoke all on schema net from public,anon,authenticated;
revoke all on all tables in schema net from public,anon,authenticated;
revoke all on all functions in schema net from public,anon,authenticated;
select cron.schedule('theyep-push-retry','* * * * *',$job$
 select net.http_get(
   url:='https://theyepapp.com/api/push',
   headers:=jsonb_build_object('Authorization','Bearer '||(v.decrypted_secret::jsonb->>'cronSecret')),
   timeout_milliseconds:=10000
 )
 from vault.decrypted_secrets v
 where v.name='theyep-push-vapid-v1'
 and exists(select 1 from public.push_outbox q
    where q.available_at<=now() and q.created_at>now()-interval '24 hours' and q.attempts<6)
 $job$);
commit;
