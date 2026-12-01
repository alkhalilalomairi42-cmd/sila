-- Parent screen-time limits and the weekly (Friday) report.
--
-- Two things the council put first: parents balancing screen time, and a
-- report that shows the week's progress. The platform does not police the
-- device clock — that is the operating system's job — but it records the
-- family's agreed limit so both sides see the same number, and it measures
-- the week against the one before so improvement is visible.

-- ---------------------------------------------------------------------
-- Screen-time limits (the family's agreed daily minutes per teen)
-- ---------------------------------------------------------------------

create table public.screen_limits (
  teen_id uuid primary key references public.profiles (id) on delete cascade,
  weekday_minutes int not null default 120 check (weekday_minutes between 0 and 1440),
  weekend_minutes int not null default 180 check (weekend_minutes between 0 and 1440),
  updated_at timestamptz not null default now()
);

-- A parent sets or updates the agreed limit for one of their own teens.
create function public.set_screen_limit(teen uuid, weekday int, weekend int)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if weekday is null or weekend is null
     or weekday not between 0 and 1440 or weekend not between 0 and 1440 then
    raise exception 'masar:invalid_limit';
  end if;
  if not private.is_parent_of(teen) then
    raise exception 'masar:not_your_teen';
  end if;

  insert into public.screen_limits (teen_id, weekday_minutes, weekend_minutes, updated_at)
  values (teen, weekday, weekend, now())
  on conflict (teen_id) do update
    set weekday_minutes = excluded.weekday_minutes,
        weekend_minutes = excluded.weekend_minutes,
        updated_at = now();
end;
$$;

revoke all on function public.set_screen_limit(uuid, int, int) from public, anon;
grant execute on function public.set_screen_limit(uuid, int, int) to authenticated;

alter table public.screen_limits enable row level security;
revoke all on public.screen_limits from anon, authenticated;
grant select on public.screen_limits to authenticated;

create policy "Teens read their own limit"
  on public.screen_limits for select to authenticated
  using (teen_id = (select auth.uid()));

create policy "Parents read the limits of teens in their family"
  on public.screen_limits for select to authenticated
  using (private.is_parent_of(teen_id));

-- ---------------------------------------------------------------------
-- Weekly report
-- ---------------------------------------------------------------------

-- The week runs Sunday→Saturday in Oman time. This week is Sunday to today;
-- last week is the Sunday→Saturday before it. The caller sees one row per
-- teen they may see — their own, or the teens in their family — because the
-- function runs with the caller's rights and row-level security decides.
create function public.weekly_report()
returns table (
  teen_id uuid,
  display_name text,
  this_points int,
  last_points int,
  this_practice int,
  last_practice int,
  this_correct int,
  last_correct int,
  this_tasks int,
  last_tasks int,
  this_challenges int,
  last_challenges int
)
language sql
stable
security invoker
set search_path = ''
as $$
  with b as (
    -- Oman date, inline: this function runs as the caller, who is not
    -- granted the private.oman_today() helper.
    select (now() at time zone 'Asia/Muscat')::date as today
  ),
  p as (
    select
      today,
      (today - extract(dow from today)::int) as this_from,
      today as this_to,
      (today - extract(dow from today)::int) - 7 as last_from,
      (today - extract(dow from today)::int) - 1 as last_to
    from b
  ),
  teens as (
    select id, display_name
    from public.profiles
    where role = 'teen'
      and (id = (select auth.uid()) or private.is_parent_of(id))
  )
  select
    t.id,
    t.display_name,
    coalesce((select sum(amount)::int from public.point_events e, p
              where e.teen_id = t.id and e.earned_on between p.this_from and p.this_to), 0),
    coalesce((select sum(amount)::int from public.point_events e, p
              where e.teen_id = t.id and e.earned_on between p.last_from and p.last_to), 0),
    (select count(*)::int from public.practice_answers a, p
     where a.teen_id = t.id and a.practice_date between p.this_from and p.this_to),
    (select count(*)::int from public.practice_answers a, p
     where a.teen_id = t.id and a.practice_date between p.last_from and p.last_to),
    (select count(*)::int from public.practice_answers a, p
     where a.teen_id = t.id and a.is_correct and a.practice_date between p.this_from and p.this_to),
    (select count(*)::int from public.practice_answers a, p
     where a.teen_id = t.id and a.is_correct and a.practice_date between p.last_from and p.last_to),
    (select count(*)::int from public.tasks k, p
     where k.teen_id = t.id and k.completed_at is not null
       and k.task_date between p.this_from and p.this_to),
    (select count(*)::int from public.tasks k, p
     where k.teen_id = t.id and k.completed_at is not null
       and k.task_date between p.last_from and p.last_to),
    (select count(*)::int from public.challenge_submissions s, p
     where s.teen_id = t.id
       and (s.created_at at time zone 'Asia/Muscat')::date between p.this_from and p.this_to),
    (select count(*)::int from public.challenge_submissions s, p
     where s.teen_id = t.id
       and (s.created_at at time zone 'Asia/Muscat')::date between p.last_from and p.last_to)
  from teens t;
$$;

revoke all on function public.weekly_report() from public, anon;
grant execute on function public.weekly_report() to authenticated;
