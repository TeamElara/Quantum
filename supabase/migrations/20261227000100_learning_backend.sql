create table public.learning_courses (
  id text primary key,
  price_paise integer not null check (price_paise >= 0)
);

insert into public.learning_courses (id, price_paise)
values ('beginner', 0), ('intermediate', 99900), ('advanced', 199900);

create table public.course_enrollments (
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id text not null references public.learning_courses(id),
  enrolled_at timestamptz not null default now(),
  primary key (user_id, course_id)
);

create table public.course_content (
  course_id text not null references public.learning_courses(id),
  resource text not null,
  preview boolean not null default false,
  payload jsonb not null,
  primary key (course_id, resource)
);

create table public.learning_progress (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  course_id text not null references public.learning_courses(id),
  position smallint not null check (position between 1 and 30),
  task text not null check (
    task in ('read', 'practice', 'quiz', 'final-review-complete')
    or task ~ '^(topic-notes-[1-9][0-9]?-read|lecture-[1-4](-answered)?)$'
    or (left(task, 8) = 'watched:' and length(task) between 9 and 600)
  ),
  completed_at timestamptz not null default now(),
  primary key (user_id, course_id, position, task)
);

alter table public.learning_courses enable row level security;
alter table public.course_enrollments enable row level security;
alter table public.course_content enable row level security;
alter table public.learning_progress enable row level security;

revoke all on public.learning_courses, public.course_enrollments, public.course_content, public.learning_progress
  from public, anon, authenticated;

grant select on public.learning_courses, public.course_enrollments, public.course_content, public.learning_progress to authenticated;
grant insert (user_id, course_id) on public.course_enrollments to authenticated;
grant insert (user_id, course_id, position, task) on public.learning_progress to authenticated;

create policy learners_read_free_beginner on public.learning_courses
  for select to authenticated
  using (id = 'beginner' and price_paise = 0);

create policy learners_read_their_enrollments on public.course_enrollments
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy learners_enroll_themselves_in_free_beginner on public.course_enrollments
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and course_id = 'beginner'
    and exists (
      select 1 from public.learning_courses where id = 'beginner' and price_paise = 0
    )
  );

create policy learners_read_allowed_content on public.course_content
  for select to authenticated
  using (
    (select auth.uid()) is not null
    and (preview or exists (
      select 1 from public.course_enrollments as enrollment
      where enrollment.user_id = (select auth.uid()) and enrollment.course_id = course_content.course_id
    ))
  );

create policy learners_read_their_progress on public.learning_progress
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy learners_record_their_progress on public.learning_progress
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and (
      exists (
        select 1 from public.course_enrollments as enrollment
        where enrollment.user_id = learning_progress.user_id and enrollment.course_id = learning_progress.course_id
      )
      or (position = 1 and task in ('lecture-1', 'lecture-1-answered'))
      or (position = case when course_id = 'beginner' then 1 else 2 end and task = 'topic-notes-1-read')
    )
  );

create function public.enroll_in_beginner()
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  learner uuid := auth.uid();
begin
  if learner is null then
    raise exception 'Sign in to enroll' using errcode = '42501';
  end if;

  if not exists (
    select 1 from public.learning_courses where id = 'beginner' and price_paise = 0
  ) then
    raise exception 'Free enrollment is unavailable' using errcode = '42501';
  end if;

  insert into public.course_enrollments (user_id, course_id) values (learner, 'beginner')
  on conflict (user_id, course_id) do nothing;
end;
$$;

revoke all on function public.enroll_in_beginner() from public, anon, authenticated;
grant execute on function public.enroll_in_beginner() to authenticated;
