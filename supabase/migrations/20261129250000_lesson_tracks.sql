-- A second lesson track: values, ethics, Arabic and Omani identity — the
-- scholars' and educators' top request. Plus a learning-outcome tag on
-- every lesson, for the curriculum alignment the council asked for.
--
-- The values content is about manners, honesty, respect, family, language
-- and identity — not religious rulings or creed. Like all content here it
-- is a draft, and the values track especially must be reviewed by Omani
-- educators and scholars before launch.

alter table public.digital_lessons
  add column track text not null default 'digital' check (track in ('digital', 'values')),
  add column outcome text;

-- Positions now repeat across tracks, so the uniqueness is per track.
alter table public.digital_lessons drop constraint digital_lessons_age_band_position_key;
alter table public.digital_lessons add constraint digital_lessons_track_position_key
  unique (age_band, track, position);

-- Shared lesson shape for a given track and the caller's age band.
create function private.lessons_for_track(band public.age_band, caller uuid, track_name text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select jsonb_agg(
      jsonb_build_object(
        'id', l.id,
        'topic', l.topic,
        'title', l.title,
        'body', l.body,
        'question', l.question,
        'options', to_jsonb(l.options),
        'outcome', l.outcome,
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
      on c.lesson_id = l.id and c.teen_id = caller
    where l.age_band = band and l.track = track_name
  ), '[]'::jsonb);
$$;

revoke all on function private.lessons_for_track(public.age_band, uuid, text) from public, anon;

-- Replace the digital-awareness reader to use the shared helper and the track.
create or replace function public.get_awareness_lessons()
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
    'lessons', private.lessons_for_track(caller.age_band, caller.id, 'digital')
  );
end;
$$;

-- The values/identity track, same contract.
create function public.get_values_lessons()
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
    'lessons', private.lessons_for_track(caller.age_band, caller.id, 'values')
  );
end;
$$;

revoke all on function public.get_values_lessons() from public, anon;
grant execute on function public.get_values_lessons() to authenticated;
