create schema quantum_private;
revoke all on schema quantum_private from public, anon, authenticated;
grant usage on schema quantum_private to authenticated;

create table quantum_private.learner_admins (
  google_email text primary key check (google_email = lower(trim(google_email)) and length(google_email) between 3 and 254)
);

create table quantum_private.lesson_video_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id text not null references public.learning_courses(id),
  day smallint not null check (day between 1 and 30),
  lecture smallint not null check (lecture between 1 and 4),
  video text not null,
  title text not null,
  duration_ms integer not null check (duration_ms between 1 and 86400000),
  watched int4multirange not null,
  last_watched_at timestamptz not null default now(),
  primary key (user_id, course_id, day, lecture, video)
);

alter table quantum_private.learner_admins enable row level security;
alter table quantum_private.lesson_video_progress enable row level security;
revoke all on quantum_private.learner_admins, quantum_private.lesson_video_progress
  from public, anon, authenticated;

create function quantum_private.save_video_progress(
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
    and (content.preview or exists (
      select 1 from public.course_enrollments enrollment
      where enrollment.user_id = learner and enrollment.course_id = p_course
    ))
  order by content.resource like 'lecture-written/%' desc
  limit 1;
  if lesson_title is null then
    raise exception 'This lesson video is unavailable to your account' using errcode = '42501';
  end if;

  -- Keep valid integer millisecond intervals. Overlaps and retries count once.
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

create function quantum_private.require_learner_admin()
returns void
language plpgsql stable
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1
    from auth.users account
    join auth.identities identity on identity.user_id = account.id and identity.provider = 'google'
    join quantum_private.learner_admins approved on approved.google_email = lower(account.email)
    where account.id = auth.uid()
      and account.email_confirmed_at is not null
      and lower(identity.identity_data->>'email') = approved.google_email
      and identity.identity_data->>'email_verified' = 'true'
  ) then
    raise exception 'Admin access is required' using errcode = '42501';
  end if;
end;
$$;

create function quantum_private.admin_learners(p_search text, p_offset integer)
returns jsonb
language plpgsql stable
security definer
set search_path = ''
as $$
declare
  result jsonb;
  query text := lower(left(trim(coalesce(p_search, '')), 120));
begin
  perform quantum_private.require_learner_admin();
  with matches as (
    select u.id, u.email, u.created_at as joined_at, u.last_sign_in_at,
           coalesce(nullif(left(u.raw_user_meta_data->>'full_name', 100), ''),
                    nullif(left(u.raw_user_meta_data->>'name', 100), '')) as name
    from auth.users u
    where query = '' or strpos(lower(coalesce(u.email, '')), query) > 0
      or strpos(lower(coalesce(u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'name', '')), query) > 0
  ), page as (
    select * from matches
    order by last_sign_in_at desc nulls last, id
    limit 25 offset greatest(coalesce(p_offset, 0), 0)
  )
  select jsonb_build_object(
    'total', (select count(*) from matches),
    'accounts', (select count(*) from auth.users),
    'enrolled', (select count(distinct user_id) from public.course_enrollments),
    'videos', (select count(*) from quantum_private.lesson_video_progress),
    'learners', coalesce(jsonb_agg(to_jsonb(page) || jsonb_build_object(
      'courses', (select count(*) from public.course_enrollments where user_id = page.id),
      'lectures', (select count(*) from public.learning_progress where user_id = page.id and task ~ '^lecture-[1-4]$')
    ) order by page.last_sign_in_at desc nulls last, page.id), '[]'::jsonb)
  ) into result from page;
  return result;
end;
$$;

create function quantum_private.admin_learner_activity(p_user_id uuid)
returns jsonb
language plpgsql stable
security definer
set search_path = ''
as $$
begin
  perform quantum_private.require_learner_admin();
  return jsonb_build_object(
    'logins', coalesce((
      select jsonb_agg(event.created_at order by event.created_at desc) from (
        select entry.created_at from auth.audit_log_entries entry
        where entry.payload->>'action' = 'login' and entry.payload->>'actor_id' = p_user_id::text
        order by entry.created_at desc limit 25
      ) event
    ), '[]'::jsonb),
    'enrollments', coalesce((
      select jsonb_agg(jsonb_build_object('course', e.course_id, 'at', e.enrolled_at) order by e.enrolled_at desc)
      from public.course_enrollments e where e.user_id = p_user_id
    ), '[]'::jsonb),
    'lectures', coalesce((
      select jsonb_agg(jsonb_build_object('course', p.course_id, 'day', p.position,
        'lecture', right(p.task, 1)::integer, 'at', p.completed_at) order by p.completed_at desc)
      from public.learning_progress p where p.user_id = p_user_id and p.task ~ '^lecture-[1-4]$'
    ), '[]'::jsonb),
    'videos', coalesce((
      select jsonb_agg(jsonb_build_object('course', activity.course, 'day', activity.day,
        'lecture', activity.lecture, 'title', activity.title, 'video', activity.video,
        'duration_ms', activity.duration_ms, 'viewed_ms', activity.viewed_ms, 'at', activity.at)
        order by activity.at desc)
      from (
        select v.course_id as course, v.day, v.lecture, v.title, v.video, v.duration_ms,
          (select sum(upper(r.part) - lower(r.part)) from unnest(v.watched) r(part)) as viewed_ms,
          v.last_watched_at as at
        from quantum_private.lesson_video_progress v where v.user_id = p_user_id
        union all
        select p.course_id, p.position, null, null, substr(p.task, 9), null, null, p.completed_at
        from public.learning_progress p
        where p.user_id = p_user_id and left(p.task, 8) = 'watched:' and not exists (
          select 1 from quantum_private.lesson_video_progress v
          where v.user_id = p_user_id and v.course_id = p.course_id and v.day = p.position and v.video = substr(p.task, 9)
        )
      ) activity
    ), '[]'::jsonb)
  );
end;
$$;

-- The exposed RPCs run as the caller. The privileged implementations remain in an unexposed schema.
create function public.save_video_progress(
  p_user_id uuid, p_course text, p_day integer, p_lecture integer,
  p_video text, p_duration_ms integer, p_ranges jsonb
)
returns void language sql security invoker set search_path = ''
as $$ select quantum_private.save_video_progress($1, $2, $3, $4, $5, $6, $7) $$;

create function public.admin_learners(p_search text, p_offset integer)
returns jsonb language sql stable security invoker set search_path = ''
as $$ select quantum_private.admin_learners($1, $2) $$;

create function public.admin_learner_activity(p_user_id uuid)
returns jsonb language sql stable security invoker set search_path = ''
as $$ select quantum_private.admin_learner_activity($1) $$;

revoke execute on all functions in schema quantum_private from public, anon, authenticated;
revoke all on function public.save_video_progress(uuid,text,integer,integer,text,integer,jsonb),
  public.admin_learners(text,integer), public.admin_learner_activity(uuid) from public, anon, authenticated;
grant execute on function quantum_private.save_video_progress(uuid,text,integer,integer,text,integer,jsonb),
  quantum_private.admin_learners(text,integer), quantum_private.admin_learner_activity(uuid),
  public.save_video_progress(uuid,text,integer,integer,text,integer,jsonb),
  public.admin_learners(text,integer), public.admin_learner_activity(uuid) to authenticated;
