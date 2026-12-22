-- Excerpt, shortened, from the app's database: a payment that was already recorded another way (told to ChatGPT, typed in)
-- is not counted again when its notification arrives late. The table below has only the columns this check needs.
create schema if not exists ledger;

create table ledger.transactions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  type text not null default 'expense',
  amount_minor bigint not null,
  currency text not null default 'JPY',
  payment_method text,
  occurred_on date not null,
  occurred_time time,
  aggregate_included boolean not null default true, -- false: kept as a record, left out of totals
  memo text,
  source_id text,
  source_data jsonb,
  created_at timestamptz not null default now()
);

create function ledger.cross_source_twin() returns trigger
language plpgsql set search_path = '' as $$
declare twin record;
begin
  -- Only an incoming notification can be a late copy. Everything else is saved as it is.
  if new.source_data->>'source_type' is distinct from 'android_notification' or new.type is distinct from 'expense' then
    return new;
  end if;
  select t.id into twin from ledger.transactions t
   where t.workspace_id = new.workspace_id
     and coalesce(t.source_id, '') not like 'android:%'
     and coalesce(t.source_data->>'source_type', '') is distinct from 'android_notification'
     and t.type = new.type and t.currency = new.currency and t.amount_minor = new.amount_minor
     and t.occurred_on = new.occurred_on
     and (t.occurred_time is null or new.occurred_time is null
          or abs(extract(epoch from (t.occurred_time - new.occurred_time))) <= 1800)
     and (new.payment_method is distinct from 'PayPay' or t.payment_method = 'PayPay')
     and coalesce(t.source_data->>'duplicate_of', '') = ''
   order by t.created_at limit 1;
  if twin.id is not null then
    -- The row is kept, so a wrong match can be undone.
    new.aggregate_included := false;
    new.source_data := coalesce(new.source_data, '{}'::jsonb)
      || jsonb_build_object('duplicate_of', twin.id, 'duplicate_reason', 'RECORDED_ENTRY_TWIN');
  end if;
  return new;
end $$;

create trigger cross_source_twin before insert on ledger.transactions
  for each row execute function ledger.cross_source_twin();
