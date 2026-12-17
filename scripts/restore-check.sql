-- Read-only. Run on a consistent snapshot, then on the isolated restore.
-- Only aggregated flags and digests leave the database. Missing tables fail the query.
with counts(name,n) as (
 select 'public.billing_test_customers', count(*) from public.billing_test_customers
 union all select 'public.billing_test_history', count(*) from public.billing_test_history
 union all select 'public.clients', count(*) from public.clients
 union all select 'public.items', count(*) from public.items
 union all select 'public.merchant_email_resets', count(*) from public.merchant_email_resets
 union all select 'public.messages', count(*) from public.messages
 union all select 'public.orders', count(*) from public.orders
 union all select 'public.request_windows', count(*) from public.request_windows
 union all select 'public.restaurants', count(*) from public.restaurants
 union all select 'public.subscription_events', count(*) from public.subscription_events
 union all select 'public.vip_email_resets', count(*) from public.vip_email_resets
 union all select 'theyep_privacy.choices', count(*) from theyep_privacy.choices
 union all select 'theyep_privacy.retention_runs', count(*) from theyep_privacy.retention_runs
), relations as (
 select c.oid, ns.nspname||'.'||c.relname as name, c.relrowsecurity, c.relforcerowsecurity
 from pg_catalog.pg_class c join pg_catalog.pg_namespace ns on ns.oid=c.relnamespace
 where ns.nspname in ('public','theyep_privacy') and c.relkind in ('r','p')
), structure as (
 select r.name, jsonb_build_array(r.relrowsecurity,r.relforcerowsecurity,
  (select jsonb_agg(jsonb_build_array(a.attname,pg_catalog.format_type(a.atttypid,a.atttypmod),
    a.attnotnull,a.attidentity,a.attgenerated) order by a.attname::text collate "C")
   from pg_catalog.pg_attribute a where a.attrelid=r.oid and a.attnum>0 and not a.attisdropped),
  (select jsonb_agg(jsonb_build_array(k.conname,k.convalidated,pg_catalog.pg_get_constraintdef(k.oid))
    order by k.conname::text collate "C") from pg_catalog.pg_constraint k where k.conrelid=r.oid),
  (select jsonb_agg(jsonb_build_array(t.tgname,t.tgenabled,pg_catalog.pg_get_triggerdef(t.oid))
    order by t.tgname::text collate "C") from pg_catalog.pg_trigger t where t.tgrelid=r.oid and not t.tgisinternal)
 ) as spec from relations r
)
select 1 as format_version,
 (select count(*) from relations) as tables,
 (select count(*) from relations where not relrowsecurity) as missing_rls,
 (select count(distinct oid) from relations cross join (values ('anon'),('authenticated')) roles(role_name)
  where has_any_column_privilege(role_name,oid,'SELECT,INSERT,UPDATE,REFERENCES')
     or has_table_privilege(role_name,oid,'DELETE,TRUNCATE,TRIGGER')) as direct_access,
 (select encode(sha256(convert_to(jsonb_object_agg(name,spec)::text,'UTF8')),'hex') from structure) as structure_hash,
 (select encode(sha256(convert_to(jsonb_object_agg(name,n)::text,'UTF8')),'hex') from counts) as counts_hash;
