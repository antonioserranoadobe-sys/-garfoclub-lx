alter table public.clients
 add column wa_consent boolean not null default false,
 add column wa_personalized boolean not null default false,
 add column wa_language text check (wa_language in ('it','pt','en','fr','de','es','pl')),
 add constraint wa_requires_consent check (not wa_personalized or wa_consent);

create schema theyep_privacy;
revoke all on schema theyep_privacy from public,anon,authenticated;
grant usage on schema theyep_privacy to service_role;
create table theyep_privacy.choices (
 event_id uuid primary key default gen_random_uuid(),
 client_id uuid not null references public.clients(id) on delete cascade,
 restaurant_id text not null,
 decided_at timestamptz not null default clock_timestamp(),
 notice text not null,
 language text not null,
 promotions boolean not null,
 personalized boolean not null
);
create index choices_client on theyep_privacy.choices(client_id,decided_at);
alter table theyep_privacy.choices enable row level security;
revoke all on theyep_privacy.choices from public,anon,authenticated,service_role;
grant insert on theyep_privacy.choices to service_role;
create function theyep_privacy.record_choice() returns trigger
 language plpgsql security invoker set search_path='' as $$
begin
 insert into theyep_privacy.choices(client_id,restaurant_id,notice,language,promotions,personalized)
 values(new.id,new.restaurant_id,'whatsapp-v1',new.wa_language,new.wa_consent,new.wa_personalized);
 return new;
end $$;
revoke all on function theyep_privacy.record_choice() from public,anon,authenticated;
grant execute on function theyep_privacy.record_choice() to service_role;
create trigger client_wa_choice after update of wa_consent,wa_personalized on public.clients
 for each row when (old.wa_consent is distinct from new.wa_consent or old.wa_personalized is distinct from new.wa_personalized)
 execute function theyep_privacy.record_choice();
notify pgrst,'reload schema';
