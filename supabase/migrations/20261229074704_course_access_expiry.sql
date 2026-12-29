-- Calculate two calendar months in UTC, preserving the original enrollment time.
alter table public.course_enrollments
  add column expires_at timestamptz generated always as (
    ((enrolled_at at time zone 'UTC') + interval '2 months') at time zone 'UTC'
  ) stored;

create function quantum_private.has_active_course_access(p_course text)
returns boolean
language sql stable
security invoker
set search_path = ''
as $$
  select exists (
    select 1 from public.course_enrollments enrollment
    where enrollment.user_id = (select auth.uid())
      and enrollment.course_id = p_course
      and enrollment.expires_at > statement_timestamp()
  );
$$;

revoke all on function quantum_private.has_active_course_access(text) from public, anon, authenticated;
grant execute on function quantum_private.has_active_course_access(text) to authenticated;

alter policy learners_read_allowed_content on public.course_content
  using (
    (select auth.uid()) is not null
    and (preview or quantum_private.has_active_course_access(course_id))
  );

alter policy learners_record_their_progress on public.learning_progress
  with check (
    user_id = (select auth.uid())
    and (
      quantum_private.has_active_course_access(course_id)
      or (position = 1 and task in ('lecture-1', 'lecture-1-answered'))
      or (position = case when course_id = 'beginner' then 1 else 2 end and task = 'topic-notes-1-read')
    )
  );

create or replace function public.enroll_in_beginner()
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

  if not quantum_private.has_active_course_access('beginner') then
    raise exception 'Course access has expired';
  end if;
end;
$$;

-- The video reporting function runs with elevated privileges, so it checks
-- current access itself. RLS also independently protects the lesson payload.
create or replace function quantum_private.save_video_progress(
  p_user_id uuid, p_course text, p_day integer, p_lecture integer,
  p_video text, p_duration_ms integer, p_ranges jsonb
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  learner uuid := auth.uid();
  lesson_title text;
  watched_ranges int4multirange;
begin
  if learner is null or learner is distinct from p_user_id then
    raise exception 'Sign in to record your own activity' using errcode = '42501';
  end if;
  if p_duration_ms is null or p_duration_ms not between 1 and 86400000
     or p_day is null or p_day not between 1 and 30
     or p_lecture is null or p_lecture not between 1 and 4
     or p_video is null or length(p_video) not between 1 and 600
     or jsonb_typeof(p_ranges) is distinct from 'array' then
    raise exception 'Invalid video progress' using errcode = '22023';
  end if;
  if jsonb_array_length(p_ranges) not between 1 and 200 then
    raise exception 'Invalid number of playback ranges' using errcode = '22023';
  end if;

  select content.payload->'lecture'->>'title' into lesson_title
  from public.course_content content
  where content.course_id = p_course
    and content.resource in (format('lecture/%s/%s', p_day, p_lecture), format('lecture-written/%s/%s', p_day, p_lecture))
    and content.payload->'media'->>'video' = p_video
    and (content.preview or quantum_private.has_active_course_access(p_course))
  order by content.resource like 'lecture-written/%' desc
  limit 1;
  if lesson_title is null then
    raise exception 'This lesson video is unavailable to your account' using errcode = '42501';
  end if;

  with parts as (
    select segment->>0 as first_ms, segment->>1 as last_ms
    from jsonb_array_elements(p_ranges) segment
    where case when jsonb_typeof(segment) = 'array' then jsonb_array_length(segment) = 2 else false end
  ), bounds as (
    select case when first_ms ~ '^[0-9]{1,8}$' then first_ms::integer end as low,
           case when last_ms ~ '^[0-9]{1,8}$' then last_ms::integer end as high
    from parts
  )
  select range_agg(case when low < high and high <= p_duration_ms then int4range(low, high) end)
    into watched_ranges from bounds;
  if watched_ranges is null then
    raise exception 'No valid playback ranges' using errcode = '22023';
  end if;

  insert into quantum_private.lesson_video_progress as existing
    (user_id, course_id, day, lecture, video, title, duration_ms, watched)
  values (learner, p_course, p_day, p_lecture, p_video, lesson_title, p_duration_ms, watched_ranges)
  on conflict (user_id, course_id, day, lecture, video) do update set
    watched = existing.watched + excluded.watched,
    duration_ms = greatest(existing.duration_ms, excluded.duration_ms),
    title = excluded.title,
    last_watched_at = now()
  where not (existing.watched @> excluded.watched) or existing.duration_ms < excluded.duration_ms;
end;
$$;
