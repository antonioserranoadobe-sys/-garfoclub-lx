begin;
alter table public.billing_test_history drop constraint billing_test_history_event_kind_check;
alter table public.billing_test_history add constraint billing_test_history_event_kind_check
 check(event_kind in ('failed','cancelled','scheduled','resumed','partial','refunded','paid','disputed','won','lost','closed'));
commit;
