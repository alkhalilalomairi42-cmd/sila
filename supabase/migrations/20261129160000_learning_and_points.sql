-- Daily practice ("تمرين اليوم") and the points ledger.
--
-- Each day a teen gets one practice set for their age band: an English
-- reading question and a maths question. A correct answer earns points.
--
-- Two things are protected here:
--   * Correct answers never reach a client before the teen has answered:
--     practice_sets has no grants at all, and is only read by functions.
--   * Points cannot be forged: point_events is written only by functions,
--     and a uniqueness rule makes each award impossible to repeat.

create type public.age_band as enum ('13-14', '15-16', '17-19');
create type public.practice_kind as enum ('reading', 'math');
create type public.point_source as enum ('learning', 'achievement', 'innovation');

-- ---------------------------------------------------------------------
-- Age band on the teen's profile
-- ---------------------------------------------------------------------

alter table public.profiles
  add column age_band public.age_band,
  add constraint profiles_age_band_teens_only check (age_band is null or role = 'teen');

grant update (age_band) on public.profiles to authenticated;

-- ---------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------

create table public.practice_sets (
  id uuid primary key default gen_random_uuid(),
  age_band public.age_band not null,
  -- Order of rotation within the band, starting at 0.
  position int not null check (position >= 0),
  reading_passage text not null,
  reading_question text not null,
  reading_options text[] not null check (cardinality(reading_options) = 3),
  reading_answer smallint not null check (reading_answer between 0 and 2),
  math_question text not null,
  math_options text[] not null check (cardinality(math_options) = 3),
  math_answer smallint not null check (math_answer between 0 and 2),
  math_explanation text not null,
  unique (age_band, position)
);

create table public.practice_answers (
  teen_id uuid not null references public.profiles (id) on delete cascade,
  practice_date date not null,
  kind public.practice_kind not null,
  set_id uuid not null references public.practice_sets (id),
  choice smallint not null check (choice between 0 and 2),
  is_correct boolean not null,
  answered_at timestamptz not null default now(),
  -- One answer per question per day: no retries, so points cannot be
  -- collected by guessing.
  primary key (teen_id, practice_date, kind)
);

create table public.point_events (
  id uuid primary key default gen_random_uuid(),
  teen_id uuid not null references public.profiles (id) on delete cascade,
  source public.point_source not null,
  amount int not null check (amount > 0),
  -- Machine-readable cause, such as 'daily_practice:reading'.
  reason text not null,
  earned_on date not null,
  created_at timestamptz not null default now(),
  -- The same cause can only be rewarded once per day.
  unique (teen_id, reason, earned_on)
);

-- ---------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------

create function private.oman_today()
returns date
language sql
stable
set search_path = ''
as $$
  select (now() at time zone 'Asia/Muscat')::date;
$$;

create function private.practice_points()
returns int
language sql
immutable
set search_path = ''
as $$
  select 5;
$$;

-- The set a teen works on for a given day. Sets rotate daily within the
-- age band. Once the teen has answered anything that day, the set they
-- started stays theirs, even if they change age band in between.
create function private.active_practice_set_id(teen uuid, band public.age_band, day date)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (
      select set_id
      from public.practice_answers
      where teen_id = teen and practice_date = day
      limit 1
    ),
    (
      select id
      from public.practice_sets
      where age_band = band
      order by position
      offset (
        abs(day - date '2026-01-01')
        % greatest((select count(*) from public.practice_sets where age_band = band), 1)
      )
      limit 1
    )
  );
$$;

revoke all on function private.oman_today() from public;
revoke all on function private.practice_points() from public;
revoke all on function private.active_practice_set_id(uuid, public.age_band, date) from public;

-- ---------------------------------------------------------------------
-- Functions called by the app
-- ---------------------------------------------------------------------

-- Today's practice for the calling teen. The correct option and the
-- explanation are included only for questions already answered.
create function public.get_daily_practice()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  caller public.profiles;
  today date := private.oman_today();
  practice public.practice_sets;
  reading public.practice_answers;
  math public.practice_answers;
begin
  select * into caller from public.profiles where id = (select auth.uid());

  if not found or caller.role <> 'teen' or caller.family_id is null then
    raise exception 'masar:teens_only';
  end if;
  if caller.age_band is null then
    return jsonb_build_object('status', 'needs_age_band');
  end if;

  select * into practice
  from public.practice_sets
  where id = private.active_practice_set_id(caller.id, caller.age_band, today);

  if not found then
    return jsonb_build_object('status', 'no_content');
  end if;

  select * into reading
  from public.practice_answers
  where teen_id = caller.id and practice_date = today and kind = 'reading';

  select * into math
  from public.practice_answers
  where teen_id = caller.id and practice_date = today and kind = 'math';

  return jsonb_build_object(
    'status', 'ready',
    'age_band', caller.age_band,
    'points_per_correct_answer', private.practice_points(),
    'reading', jsonb_build_object(
      'passage', practice.reading_passage,
      'question', practice.reading_question,
      'options', to_jsonb(practice.reading_options),
      'answer', case when reading.teen_id is null then null else jsonb_build_object(
        'choice', reading.choice,
        'is_correct', reading.is_correct,
        'correct_choice', practice.reading_answer
      ) end
    ),
    'math', jsonb_build_object(
      'question', practice.math_question,
      'options', to_jsonb(practice.math_options),
      'answer', case when math.teen_id is null then null else jsonb_build_object(
        'choice', math.choice,
        'is_correct', math.is_correct,
        'correct_choice', practice.math_answer,
        'explanation', practice.math_explanation
      ) end
    )
  );
end;
$$;

-- Records the teen's one answer to today's reading or maths question and
-- awards points if it is correct. Returns whether it was correct.
create function public.answer_daily_practice(question_kind public.practice_kind, chosen_option int)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller public.profiles;
  today date := private.oman_today();
  practice public.practice_sets;
  is_right boolean;
begin
  select * into caller from public.profiles where id = (select auth.uid());

  if not found or caller.role <> 'teen' or caller.family_id is null then
    raise exception 'masar:teens_only';
  end if;
  if caller.age_band is null then
    raise exception 'masar:age_band_required';
  end if;
  if question_kind is null or chosen_option is null or chosen_option not between 0 and 2 then
    raise exception 'masar:invalid_choice';
  end if;

  select * into practice
  from public.practice_sets
  where id = private.active_practice_set_id(caller.id, caller.age_band, today);

  if not found then
    raise exception 'masar:no_content';
  end if;

  is_right := chosen_option = case question_kind
    when 'reading' then practice.reading_answer
    else practice.math_answer
  end;

  begin
    insert into public.practice_answers (teen_id, practice_date, kind, set_id, choice, is_correct)
    values (caller.id, today, question_kind, practice.id, chosen_option, is_right);
  exception when unique_violation then
    raise exception 'masar:already_answered';
  end;

  if is_right then
    insert into public.point_events (teen_id, source, amount, reason, earned_on)
    values (caller.id, 'learning', private.practice_points(), 'daily_practice:' || question_kind, today);
  end if;

  return is_right;
end;
$$;

-- Point totals of the teens the caller may see: a teen's own, or those of
-- the teens in a parent's family. Runs with the caller's rights, so
-- row-level security decides.
create function public.points_totals()
returns table (teen_id uuid, total int)
language sql
stable
security invoker
set search_path = ''
as $$
  select teen_id, sum(amount)::int
  from public.point_events
  group by teen_id;
$$;

revoke all on function public.get_daily_practice() from public, anon;
revoke all on function public.answer_daily_practice(public.practice_kind, int) from public, anon;
revoke all on function public.points_totals() from public, anon;
grant execute on function public.get_daily_practice() to authenticated;
grant execute on function public.answer_daily_practice(public.practice_kind, int) to authenticated;
grant execute on function public.points_totals() to authenticated;

-- ---------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------

alter table public.practice_sets enable row level security;
alter table public.practice_answers enable row level security;
alter table public.point_events enable row level security;

revoke all on public.practice_sets from anon, authenticated;
revoke all on public.practice_answers from anon, authenticated;
revoke all on public.point_events from anon, authenticated;

grant select on public.practice_answers to authenticated;
grant select on public.point_events to authenticated;

create index point_events_teen_id_idx on public.point_events (teen_id);

create policy "Teens read their own practice answers"
  on public.practice_answers for select to authenticated
  using (teen_id = (select auth.uid()));

create policy "Parents read the practice answers of teens in their family"
  on public.practice_answers for select to authenticated
  using (private.is_parent_of(teen_id));

create policy "Teens read their own points"
  on public.point_events for select to authenticated
  using (teen_id = (select auth.uid()));

create policy "Parents read the points of teens in their family"
  on public.point_events for select to authenticated
  using (private.is_parent_of(teen_id));
