create table quantum_private.course_reminder_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  enabled boolean not null,
  unsubscribe_token uuid not null unique default gen_random_uuid(),
  updated_at timestamptz not null default now()
);

create table quantum_private.course_email_queue (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id text references public.learning_courses(id),
  kind text not null check (kind in ('welcome', 'reminder')),
  due_at timestamptz not null,
  state text not null default 'pending'
    check (state in ('pending', 'sending', 'sent', 'skipped', 'failed', 'review')),
  attempts smallint not null default 0,
  claimed_at timestamptz,
  finished_at timestamptz,
  outcome text,
  check ((kind = 'welcome') = (course_id is not null)),
  unique nulls not distinct (user_id, kind, course_id)
);

create index course_email_due on quantum_private.course_email_queue (due_at)
  where state = 'pending';

alter table quantum_private.course_reminder_preferences enable row level security;
alter table quantum_private.course_email_queue enable row level security;
revoke all on quantum_private.course_reminder_preferences, quantum_private.course_email_queue from public, anon, authenticated;

-- Enrollment and the welcome message are recorded in the same transaction.
create function quantum_private.queue_course_welcome()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into quantum_private.course_email_queue (user_id, course_id, kind, due_at)
  values (new.user_id, new.course_id, 'welcome', statement_timestamp())
  on conflict (user_id, kind, course_id) do nothing;

  update quantum_private.course_email_queue
  set state = 'skipped', outcome = 'enrolled', finished_at = statement_timestamp()
  where user_id = new.user_id and kind = 'reminder' and state = 'pending';
  return new;
end;
$$;

revoke all on function quantum_private.queue_course_welcome() from public, anon, authenticated;
create trigger course_email_queue_welcome
after insert on public.course_enrollments
for each row execute function quantum_private.queue_course_welcome();

create function quantum_private.set_course_reminders(p_enabled boolean)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  learner uuid := auth.uid();
  signed_in_at timestamptz;
begin
  if learner is null or p_enabled is null then
    raise exception 'Sign in to choose your email preferences' using errcode = '42501';
  end if;

  insert into quantum_private.course_reminder_preferences (user_id, enabled)
  values (learner, p_enabled)
  on conflict (user_id) do update
    set enabled = excluded.enabled, updated_at = statement_timestamp();

  if not p_enabled then
    update quantum_private.course_email_queue
    set state = 'skipped', outcome = 'unsubscribed', finished_at = statement_timestamp()
    where user_id = learner and kind = 'reminder' and state = 'pending';
    return;
  end if;

  if exists (select 1 from public.course_enrollments where user_id = learner) then return; end if;
  select coalesce(last_sign_in_at, statement_timestamp()) into signed_in_at
  from auth.users where id = learner;

  insert into quantum_private.course_email_queue (user_id, kind, due_at)
  values (learner, 'reminder', signed_in_at + interval '72 hours')
  on conflict (user_id, kind, course_id) do update
    set due_at = excluded.due_at, state = 'pending', finished_at = null, outcome = null
  where course_email_queue.state = 'skipped' and course_email_queue.outcome = 'unsubscribed';
end;
$$;

create function public.set_course_reminders(p_enabled boolean)
returns void language sql security invoker set search_path = ''
as $$ select quantum_private.set_course_reminders($1) $$;

revoke all on function quantum_private.set_course_reminders(boolean), public.set_course_reminders(boolean) from public, anon, authenticated;
grant execute on function quantum_private.set_course_reminders(boolean), public.set_course_reminders(boolean) to authenticated;

create function quantum_private.unsubscribe_course_reminders(p_token uuid)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  learner uuid;
begin
  update quantum_private.course_reminder_preferences
  set enabled = false, updated_at = statement_timestamp()
  where unsubscribe_token = p_token
  returning user_id into learner;

  update quantum_private.course_email_queue
  set state = 'skipped', outcome = 'unsubscribed', finished_at = statement_timestamp()
  where user_id = learner and kind = 'reminder' and state = 'pending';
end;
$$;

-- A worker claims one due job and rechecks eligibility immediately before sending.
create function quantum_private.claim_course_email()
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  job quantum_private.course_email_queue%rowtype;
  recipient text;
  learner_name text;
  deadline timestamptz;
  token uuid;
  skip_reason text;
begin
  -- An interrupted SMTP send may already have been accepted. Don't send it twice.
  update quantum_private.course_email_queue
  set state = 'review', outcome = 'delivery_unknown', finished_at = statement_timestamp()
  where state = 'sending' and claimed_at < statement_timestamp() - interval '15 minutes';

  select * into job from quantum_private.course_email_queue
  where state = 'pending' and due_at <= statement_timestamp()
  order by case when kind = 'welcome' then 0 else 1 end, due_at, id
  for update skip locked limit 1;
  if not found then return null; end if;

  select account.email, coalesce(account.raw_user_meta_data->>'given_name',
    account.raw_user_meta_data->>'full_name', account.raw_user_meta_data->>'name')
    into recipient, learner_name
  from auth.users account
  where account.id = job.user_id and account.email_confirmed_at is not null;

  if recipient is null then
    skip_reason := 'unverified_email';
  elsif job.kind = 'welcome' then
    select expires_at into deadline from public.course_enrollments
    where user_id = job.user_id and course_id = job.course_id;
    if deadline is null or deadline <= statement_timestamp() then skip_reason := 'course_unavailable'; end if;
  else
    select unsubscribe_token into token from quantum_private.course_reminder_preferences
    where user_id = job.user_id and enabled;
    if token is null then skip_reason := 'unsubscribed';
    elsif exists (select 1 from public.course_enrollments where user_id = job.user_id) then skip_reason := 'enrolled';
    elsif job.due_at < statement_timestamp() - interval '7 days' then skip_reason := 'reminder_window_passed';
    end if;
  end if;

  if skip_reason is not null then
    update quantum_private.course_email_queue
    set state = 'skipped', outcome = skip_reason, finished_at = statement_timestamp()
    where id = job.id;
    return jsonb_build_object('skipped', true);
  end if;

  update quantum_private.course_email_queue
  set state = 'sending', attempts = attempts + 1, claimed_at = statement_timestamp()
  where id = job.id;

  return jsonb_build_object(
    'id', job.id, 'attempt', job.attempts + 1, 'kind', job.kind,
    'course', job.course_id, 'recipient', recipient, 'name', left(learner_name, 80),
    'expiresAt', deadline, 'unsubscribeToken', token
  );
end;
$$;

create function quantum_private.finish_course_email(p_id uuid, p_attempt integer, p_outcome text)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if p_outcome not in ('sent', 'retry', 'failed', 'review') or p_outcome is null then
    raise exception 'Invalid course email result' using errcode = '22023';
  end if;

  update quantum_private.course_email_queue
  set state = case when p_outcome = 'retry' then case when attempts < 5 then 'pending' else 'failed' end else p_outcome end,
      due_at = case when p_outcome = 'retry' and attempts < 5
                    then statement_timestamp() + (interval '5 minutes' * attempts) else due_at end,
      finished_at = case when p_outcome = 'retry' and attempts < 5 then null else statement_timestamp() end,
      outcome = p_outcome
  where id = p_id and attempts = p_attempt and state = 'sending';
end;
$$;

create function public.claim_course_email()
returns jsonb language sql security invoker set search_path = ''
as $$ select quantum_private.claim_course_email() $$;

create function public.finish_course_email(p_id uuid, p_attempt integer, p_outcome text)
returns void language sql security invoker set search_path = ''
as $$ select quantum_private.finish_course_email($1, $2, $3) $$;

create function public.unsubscribe_course_reminders(p_token uuid)
returns void language sql security invoker set search_path = ''
as $$ select quantum_private.unsubscribe_course_reminders($1) $$;

grant usage on schema quantum_private to service_role;
revoke all on function quantum_private.claim_course_email(), quantum_private.finish_course_email(uuid,integer,text),
  quantum_private.unsubscribe_course_reminders(uuid), public.claim_course_email(),
  public.finish_course_email(uuid,integer,text), public.unsubscribe_course_reminders(uuid)
  from public, anon, authenticated;
grant execute on function quantum_private.claim_course_email(), quantum_private.finish_course_email(uuid,integer,text),
  quantum_private.unsubscribe_course_reminders(uuid), public.claim_course_email(),
  public.finish_course_email(uuid,integer,text), public.unsubscribe_course_reminders(uuid) to service_role;
