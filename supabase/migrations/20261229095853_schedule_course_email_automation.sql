create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron;

create function quantum_private.wake_course_mail()
returns void language plpgsql security definer set search_path = ''
as $$
declare
  endpoint text;
  worker_key text;
begin
  if not exists (
    select 1 from quantum_private.course_email_queue
    where (state = 'pending' and due_at <= statement_timestamp())
       or (state = 'sending' and claimed_at < statement_timestamp() - interval '15 minutes')
  ) then return; end if;

  select decrypted_secret into endpoint from vault.decrypted_secrets where name = 'course_mail_endpoint';
  select decrypted_secret into worker_key from vault.decrypted_secrets where name = 'course_mail_worker_key';
  if endpoint is null or worker_key is null then return; end if;

  perform net.http_post(
    url := endpoint,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-course-mail-key', worker_key),
    body := '{}'::jsonb,
    timeout_milliseconds := 50000
  );
end;
$$;

create function quantum_private.send_course_welcome_after_enrollment()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  perform quantum_private.wake_course_mail();
  return new;
exception when others then
  -- The next scheduled run will pick up the saved email.
  return new;
end;
$$;

revoke all on function quantum_private.wake_course_mail(), quantum_private.send_course_welcome_after_enrollment()
  from public, anon, authenticated;

-- Alphabetically ordered after the trigger that inserts the welcome job.
create trigger course_email_wake_worker
after insert on public.course_enrollments
for each row execute function quantum_private.send_course_welcome_after_enrollment();

select cron.schedule('quantum-course-mail', '* * * * *', 'select quantum_private.wake_course_mail()');
