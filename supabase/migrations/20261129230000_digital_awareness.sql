-- Digital-awareness lessons ("الوعي الرقمي") — the council's second-ranked
-- recommendation: a graded, age-appropriate curriculum that turns the
-- device from a toy into a tool.
--
-- Same protection as daily practice: the right answer never reaches a
-- client before the teen has answered (digital_lessons has no grants and is
-- read only through functions), and points cannot be forged (point_events
-- is written only here, once per lesson).

create table public.digital_lessons (
  id uuid primary key default gen_random_uuid(),
  age_band public.age_band not null,
  position int not null check (position >= 0),
  topic text not null,
  title text not null,
  body text not null,
  question text not null,
  options text[] not null check (cardinality(options) = 3),
  answer smallint not null check (answer between 0 and 2),
  explanation text not null,
  unique (age_band, position)
);

create table public.digital_lesson_completions (
  teen_id uuid not null references public.profiles (id) on delete cascade,
  lesson_id uuid not null references public.digital_lessons (id),
  choice smallint not null check (choice between 0 and 2),
  is_correct boolean not null,
  completed_on date not null,
  answered_at timestamptz not null default now(),
  -- Each lesson is completed once, ever.
  primary key (teen_id, lesson_id)
);

create index digital_lesson_completions_teen_idx
  on public.digital_lesson_completions (teen_id);

create function private.awareness_points()
returns int language sql immutable set search_path = '' as $$ select 10; $$;

revoke all on function private.awareness_points() from public;

-- The lessons for the caller's age band, each with its completion state. The
-- answer and explanation appear only for lessons already completed.
create function public.get_awareness_lessons()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  caller public.profiles;
begin
  select * into caller from public.profiles where id = (select auth.uid());
  if not found or caller.role <> 'teen' or caller.family_id is null then
    raise exception 'masar:teens_only';
  end if;
  if caller.age_band is null then
    return jsonb_build_object('status', 'needs_age_band');
  end if;

  return jsonb_build_object(
    'status', 'ready',
    'points_per_lesson', private.awareness_points(),
    'lessons', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'id', l.id,
          'topic', l.topic,
          'title', l.title,
          'body', l.body,
          'question', l.question,
          'options', to_jsonb(l.options),
          'completion', case when c.teen_id is null then null else jsonb_build_object(
            'choice', c.choice,
            'is_correct', c.is_correct,
            'correct_choice', l.answer,
            'explanation', l.explanation
          ) end
        ) order by l.position
      )
      from public.digital_lessons l
      left join public.digital_lesson_completions c
        on c.lesson_id = l.id and c.teen_id = caller.id
      where l.age_band = caller.age_band
    ), '[]'::jsonb)
  );
end;
$$;

-- Records the teen's one answer to a lesson and awards points if correct.
create function public.complete_awareness_lesson(lesson uuid, chosen int)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller public.profiles;
  l public.digital_lessons;
  is_right boolean;
  today date := (now() at time zone 'Asia/Muscat')::date;
begin
  select * into caller from public.profiles where id = (select auth.uid());
  if not found or caller.role <> 'teen' or caller.family_id is null then
    raise exception 'masar:teens_only';
  end if;
  if chosen is null or chosen not between 0 and 2 then
    raise exception 'masar:invalid_choice';
  end if;

  select * into l from public.digital_lessons where id = lesson;
  if not found then
    raise exception 'masar:no_content';
  end if;
  if l.age_band <> caller.age_band then
    raise exception 'masar:wrong_band';
  end if;

  is_right := chosen = l.answer;

  begin
    insert into public.digital_lesson_completions (teen_id, lesson_id, choice, is_correct, completed_on)
    values (caller.id, lesson, chosen, is_right, today);
  exception when unique_violation then
    raise exception 'masar:already_done';
  end;

  if is_right then
    insert into public.point_events (teen_id, source, amount, reason, earned_on)
    values (caller.id, 'learning', private.awareness_points(), 'awareness:' || lesson::text, today);
  end if;

  return is_right;
end;
$$;

revoke all on function public.get_awareness_lessons() from public, anon;
revoke all on function public.complete_awareness_lesson(uuid, int) from public, anon;
grant execute on function public.get_awareness_lessons() to authenticated;
grant execute on function public.complete_awareness_lesson(uuid, int) to authenticated;

alter table public.digital_lessons enable row level security;
alter table public.digital_lesson_completions enable row level security;

revoke all on public.digital_lessons from anon, authenticated;
revoke all on public.digital_lesson_completions from anon, authenticated;

grant select on public.digital_lesson_completions to authenticated;

create policy "Teens read their own lesson completions"
  on public.digital_lesson_completions for select to authenticated
  using (teen_id = (select auth.uid()));

create policy "Parents read the lesson completions of teens in their family"
  on public.digital_lesson_completions for select to authenticated
  using (private.is_parent_of(teen_id));
