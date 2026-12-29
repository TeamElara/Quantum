create table quantum_private.course_mail_tickets (
  ticket uuid primary key default gen_random_uuid(),
  expires_at timestamptz not null default (statement_timestamp() + interval '60 seconds')
);
alter table quantum_private.course_mail_tickets enable row level security;
revoke all on quantum_private.course_mail_tickets from public, anon, authenticated;

create function quantum_private.consume_course_mail_ticket(p_ticket uuid)
returns boolean language sql security definer set search_path = ''
as $$
  with consumed as (
    delete from quantum_private.course_mail_tickets
    where ticket = p_ticket and expires_at > statement_timestamp()
    returning ticket
  )
  select exists (select 1 from consumed);
$$;

create function public.consume_course_mail_ticket(p_ticket uuid)
returns boolean language sql security invoker set search_path = ''
as $$ select quantum_private.consume_course_mail_ticket($1) $$;

revoke all on function quantum_private.consume_course_mail_ticket(uuid), public.consume_course_mail_ticket(uuid)
  from public, anon, authenticated;
grant execute on function quantum_private.consume_course_mail_ticket(uuid), public.consume_course_mail_ticket(uuid)
  to service_role;

create or replace function quantum_private.wake_course_mail()
returns void language plpgsql security definer set search_path = ''
as $$
declare
  endpoint text;
  issued_ticket uuid;
begin
  delete from quantum_private.course_mail_tickets where expires_at <= statement_timestamp();

  if not exists (
    select 1 from quantum_private.course_email_queue
    where (state = 'pending' and due_at <= statement_timestamp())
       or (state = 'sending' and claimed_at < statement_timestamp() - interval '15 minutes')
  ) then return; end if;

  select decrypted_secret into endpoint from vault.decrypted_secrets where name = 'course_mail_endpoint';
  if endpoint is null then return; end if;
  insert into quantum_private.course_mail_tickets default values returning ticket into issued_ticket;

  perform net.http_post(
    url := endpoint,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-course-mail-ticket', issued_ticket),
    body := '{}'::jsonb,
    timeout_milliseconds := 50000
  );
end;
$$;

delete from vault.secrets where name = 'course_mail_worker_key';
