-- Run with a database administrator role on the project with pg_cron enabled.
-- Read-only. No application records, commands, secrets or customer data returned.
with expected(rel,col) as (values
 ('restaurants','team_digest'),('restaurants','team_version'),
 ('billing_test_customers','checkout_until'),('billing_test_customers','checkout_fingerprint')
), fields as (
 select e.*,a.attnum,c.oid from expected e
 left join pg_class c on c.relname=e.rel and c.relnamespace='public'::regnamespace
 left join pg_attribute a on a.attrelid=c.oid and a.attname=e.col and not a.attisdropped
), tables as (
 select oid,relrowsecurity from pg_class where relnamespace='public'::regnamespace and relkind in ('r','p')
), job as (
 select active,jobid,command,schedule from cron.job where jobname='theyep-retention'
)
select
 (select count(*) from tables) public_tables,
 (select count(*) from tables where not relrowsecurity) missing_rls,
 (select count(distinct oid) from tables cross join (values ('anon'),('authenticated')) r(role_name)
  where has_any_column_privilege(role_name,oid,'SELECT,INSERT,UPDATE')
  or has_table_privilege(role_name,oid,'DELETE,TRUNCATE')) direct_access,
 (select count(*) from fields where attnum is null) missing_fields,
 (select count(*) from fields where attnum is not null and
   (not has_column_privilege('service_role',oid,attnum,'SELECT')
   or not has_column_privilege('service_role',oid,attnum,'UPDATE'))) missing_grants,
 exists(select from pg_trigger where tgrelid='public.restaurants'::regclass
   and tgname='clear_team_access' and tgenabled in ('O','A')) team_reset,
 exists(select from pg_constraint where conrelid='public.billing_test_customers'::regclass
   and conname='checkout_guard_valid' and convalidated) checkout_guard,
 (select count(*) from job where active and schedule='17 3 * * *'
   and trim(command)='select theyep_privacy.maintain(true)') retention_jobs,
 (select d.status from cron.job_run_details d join job using(jobid)
   order by d.start_time desc nulls last limit 1) last_run,
 (select max(d.end_time) from cron.job_run_details d join job using(jobid)
   where d.status='succeeded') last_success;
