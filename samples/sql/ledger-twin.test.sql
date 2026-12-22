-- Run against an empty database: psql -v ON_ERROR_STOP=1 -f samples/sql/ledger-twin.sql -f samples/sql/ledger-twin.test.sql
begin;
create function pg_temp.add(source text, amount bigint, at timestamp, method text default 'PayPay') returns boolean language sql as $$
  insert into ledger.transactions (workspace_id, amount_minor, payment_method, occurred_on, occurred_time, source_id, source_data)
  values ('00000000-0000-0000-0000-000000000001', amount, method, at::date, at::time, source || ':' || gen_random_uuid(),
          case when source = 'android' then '{"source_type":"android_notification"}'::jsonb end)
  returning aggregate_included $$;
create function pg_temp.check(name text, got boolean, want boolean) returns void language plpgsql as $$
begin
  if got is distinct from want then raise exception 'FAIL %: counted=%, expected %', name, got, want; end if;
  raise notice 'ok - %', name;
end $$;

select pg_temp.check('an entry told to ChatGPT is counted', pg_temp.add('chatgpt', 570, '2026-12-13 14:23'), true);
select pg_temp.check('its notification 12 minutes later is not counted again', pg_temp.add('android', 570, '2026-12-13 14:35'), false);
select pg_temp.check('the same amount 31 minutes later is a new payment', pg_temp.add('android', 570, '2026-12-13 14:54'), true);
select pg_temp.check('another amount is a new payment', pg_temp.add('android', 580, '2026-12-13 14:24'), true);
select pg_temp.check('a card entry does not hide a PayPay payment', pg_temp.add('chatgpt', 900, '2026-12-13 18:00', 'card'), true);
select pg_temp.check('... so the PayPay one is counted', pg_temp.add('android', 900, '2026-12-13 18:01'), true);
-- Known limit: the check compares within one day, so a pair on either side of midnight is counted twice.
select pg_temp.check('before midnight', pg_temp.add('chatgpt', 308, '2026-12-14 23:58'), true);
select pg_temp.check('known limit: after midnight it is counted again', pg_temp.add('android', 308, '2026-12-15 00:03'), true);
do $$ begin
  if (select count(*) from ledger.transactions) <> 8 then raise exception 'FAIL: a row was lost'; end if;
  raise notice 'ok - skipped payments stay in the table';
end $$;
rollback;
