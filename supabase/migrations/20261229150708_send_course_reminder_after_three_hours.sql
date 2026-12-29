create or replace function quantum_private.queue_course_reminder_on_sign_in()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' and new.last_sign_in_at is not distinct from old.last_sign_in_at then
    return new;
  end if;

  if exists (select 1 from public.course_enrollments where user_id = new.id) then
    return new;
  end if;

  insert into quantum_private.course_reminder_preferences (user_id, enabled)
  values (new.id, true)
  on conflict (user_id) do nothing;

  if exists (
    select 1 from quantum_private.course_reminder_preferences
    where user_id = new.id and enabled
  ) then
    insert into quantum_private.course_email_queue (user_id, kind, due_at)
    values (new.id, 'reminder', new.last_sign_in_at + interval '3 hours')
    on conflict (user_id, kind, course_id) do nothing;
  end if;

  return new;
exception when others then
  -- The learner must still be able to sign in if the email queue is unavailable.
  raise log 'Could not queue a course reminder at sign-in (SQLSTATE %)', sqlstate;
  return new;
end;
$$;

-- Move unsent reminders to three hours after their original sign-in.
update quantum_private.course_email_queue
set due_at = due_at - interval '69 hours'
where kind = 'reminder' and state = 'pending' and attempts = 0;
