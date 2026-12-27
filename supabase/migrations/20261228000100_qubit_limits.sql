-- How many questions each learner has asked Qubit on each day. Only the server can see or change it.
create table public.qubit_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null default current_date,
  questions integer not null default 0 check (questions >= 0),
  primary key (user_id, day)
);
create index qubit_usage_day on public.qubit_usage (day);

alter table public.qubit_usage enable row level security;
revoke all on public.qubit_usage from public, anon, authenticated;

-- Counts one question. Returns how many are left today, -1 if the learner has none left,
-- and -2 if the whole site has reached its limit.
create function public.take_qubit_question(learner uuid, per_learner integer, everyone integer)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  used integer;
begin
  -- one at a time, so that two questions at once cannot both take the last place
  perform pg_catalog.pg_advisory_xact_lock(724001);

  select questions into used from public.qubit_usage where user_id = learner and day = current_date;
  if coalesce(used, 0) >= per_learner then
    return -1;
  end if;
  if (select coalesce(sum(questions), 0) from public.qubit_usage where day = current_date) >= everyone then
    return -2;
  end if;

  insert into public.qubit_usage as usage (user_id, day, questions) values (learner, current_date, 1)
  on conflict (user_id, day) do update set questions = usage.questions + 1
  returning usage.questions into used;
  return per_learner - used;
end;
$$;

revoke all on function public.take_qubit_question(uuid, integer, integer) from public, anon, authenticated;
grant execute on function public.take_qubit_question(uuid, integer, integer) to service_role;
