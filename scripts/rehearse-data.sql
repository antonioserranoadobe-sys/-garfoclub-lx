-- Small installations only. In-memory encrypted data recovery rehearsal.
-- One snapshot, ephemeral server-side key, no returned records or persistent changes.
with source as materialized (
 select 'public.billing_test_customers' as rel, coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) as payload from public.billing_test_customers r
 union all select 'public.billing_test_history' as rel, coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) as payload from public.billing_test_history r
 union all select 'public.clients' as rel, coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) as payload from public.clients r
 union all select 'public.items' as rel, coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) as payload from public.items r
 union all select 'public.merchant_email_resets' as rel, coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) as payload from public.merchant_email_resets r
 union all select 'public.messages' as rel, coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) as payload from public.messages r
 union all select 'public.orders' as rel, coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) as payload from public.orders r
 union all select 'public.request_windows' as rel, coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) as payload from public.request_windows r
 union all select 'public.restaurants' as rel, coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) as payload from public.restaurants r
 union all select 'public.subscription_events' as rel, coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) as payload from public.subscription_events r
 union all select 'public.vip_email_resets' as rel, coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) as payload from public.vip_email_resets r
 union all select 'theyep_privacy.choices' as rel, coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) as payload from theyep_privacy.choices r
 union all select 'theyep_privacy.retention_runs' as rel, coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) as payload from theyep_privacy.retention_runs r
), secret as materialized (select encode(extensions.gen_random_bytes(32),'hex') as k),
archive as materialized (
 select rel, extensions.pgp_sym_encrypt(payload::text,k,'cipher-algo=aes256,compress-algo=1') as blob from source cross join secret
), recovered as materialized (
 select rel, extensions.pgp_sym_decrypt(blob,k)::jsonb as payload from archive cross join secret
), rebuilt as (
 select 'public.billing_test_customers' as rel, coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) as payload
 from jsonb_populate_recordset(null::public.billing_test_customers,(select payload from recovered where rel='public.billing_test_customers')) r
 union all select 'public.billing_test_history' as rel, coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) as payload
 from jsonb_populate_recordset(null::public.billing_test_history,(select payload from recovered where rel='public.billing_test_history')) r
 union all select 'public.clients' as rel, coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) as payload
 from jsonb_populate_recordset(null::public.clients,(select payload from recovered where rel='public.clients')) r
 union all select 'public.items' as rel, coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) as payload
 from jsonb_populate_recordset(null::public.items,(select payload from recovered where rel='public.items')) r
 union all select 'public.merchant_email_resets' as rel, coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) as payload
 from jsonb_populate_recordset(null::public.merchant_email_resets,(select payload from recovered where rel='public.merchant_email_resets')) r
 union all select 'public.messages' as rel, coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) as payload
 from jsonb_populate_recordset(null::public.messages,(select payload from recovered where rel='public.messages')) r
 union all select 'public.orders' as rel, coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) as payload
 from jsonb_populate_recordset(null::public.orders,(select payload from recovered where rel='public.orders')) r
 union all select 'public.request_windows' as rel, coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) as payload
 from jsonb_populate_recordset(null::public.request_windows,(select payload from recovered where rel='public.request_windows')) r
 union all select 'public.restaurants' as rel, coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) as payload
 from jsonb_populate_recordset(null::public.restaurants,(select payload from recovered where rel='public.restaurants')) r
 union all select 'public.subscription_events' as rel, coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) as payload
 from jsonb_populate_recordset(null::public.subscription_events,(select payload from recovered where rel='public.subscription_events')) r
 union all select 'public.vip_email_resets' as rel, coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) as payload
 from jsonb_populate_recordset(null::public.vip_email_resets,(select payload from recovered where rel='public.vip_email_resets')) r
 union all select 'theyep_privacy.choices' as rel, coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) as payload
 from jsonb_populate_recordset(null::theyep_privacy.choices,(select payload from recovered where rel='theyep_privacy.choices')) r
 union all select 'theyep_privacy.retention_runs' as rel, coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) as payload
 from jsonb_populate_recordset(null::theyep_privacy.retention_runs,(select payload from recovered where rel='theyep_privacy.retention_runs')) r
)
select count(*) as tables_checked, count(*) filter(where s.payload=b.payload) as tables_matching,
 (select count(*) from pg_class where relnamespace in ('public'::regnamespace,'theyep_privacy'::regnamespace)
 and relkind in ('p','r')) as expected_tables
from source s join rebuilt b using(rel);
