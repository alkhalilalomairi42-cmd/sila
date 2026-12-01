-- Startup challenges ("تحديات الشركات الناشئة").
--
-- A challenge is a real problem posted by a startup, with a reward. Teens
-- across every family can browse the open challenges and submit their
-- work (a link to a design, a page, a document). A teen submits once per
-- challenge and can edit or withdraw it while the challenge is open.
--
-- What this migration deliberately does NOT do: decide a winner or award
-- the reward. Judging belongs to the company, and there is no company or
-- admin role in the system yet. So no client can change a submission's
-- status, and no points are written here. The `status` column and the
-- `innovation` point source exist for that future judging tool.
--
-- Challenges themselves are seeded content, managed through migrations
-- like the practice sets, never written by a client.

create type public.challenge_status as enum ('open', 'closed');
create type public.submission_status as enum (
  'submitted', 'shortlisted', 'winner', 'not_selected'
);

-- ---------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------

create table public.challenges (
  id uuid primary key default gen_random_uuid(),
  company_name text not null check (char_length(btrim(company_name)) between 1 and 80),
  company_sector text not null check (char_length(btrim(company_sector)) between 1 and 80),
  title text not null check (char_length(btrim(title)) between 1 and 120),
  brief text not null check (char_length(btrim(brief)) between 1 and 1000),
  -- The offer as shown to teens, e.g. "15 ر.ع + 50 نقطة". The money is
  -- handled off the platform; the app pays nothing.
  reward_label text not null check (char_length(btrim(reward_label)) between 1 and 80),
  reward_points int not null default 0 check (reward_points >= 0),
  deadline date not null,
  status public.challenge_status not null default 'open',
  created_at timestamptz not null default now()
);

create index challenges_status_deadline_idx on public.challenges (status, deadline);

create table public.challenge_submissions (
  id uuid primary key default gen_random_uuid(),
  challenge_id uuid not null references public.challenges (id) on delete cascade,
  teen_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  -- A link to the teen's work. Validated in the app; stored as given.
  work_url text not null check (char_length(btrim(work_url)) between 1 and 500),
  note text check (note is null or char_length(note) <= 500),
  status public.submission_status not null default 'submitted',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- One submission per challenge per teen.
  unique (challenge_id, teen_id)
);

create index challenge_submissions_teen_idx on public.challenge_submissions (teen_id);
create index challenge_submissions_challenge_idx on public.challenge_submissions (challenge_id);

-- Keeps updated_at honest, so an edit is visible without trusting the client.
create function private.touch_submission()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger challenge_submissions_touch
  before update on public.challenge_submissions
  for each row execute function private.touch_submission();

-- ---------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------

alter table public.challenges enable row level security;
alter table public.challenge_submissions enable row level security;

revoke all on public.challenges from anon, authenticated;
revoke all on public.challenge_submissions from anon, authenticated;

-- Challenges are a shared opportunity board: any signed-in member reads
-- them. They are never written by a client.
grant select on public.challenges to authenticated;

-- A submission's status is not in this grant, so no client can set it.
grant select, delete on public.challenge_submissions to authenticated;
grant insert (challenge_id, work_url, note) on public.challenge_submissions to authenticated;
grant update (work_url, note) on public.challenge_submissions to authenticated;

create policy "Members read challenges"
  on public.challenges for select to authenticated
  using (true);

create policy "Teens read their own submissions"
  on public.challenge_submissions for select to authenticated
  using (teen_id = (select auth.uid()));

create policy "Parents read the submissions of teens in their family"
  on public.challenge_submissions for select to authenticated
  using (private.is_parent_of(teen_id));

-- A teen may submit only to a challenge that is open and not past its
-- deadline, and only in their own name.
create policy "Teens submit to open challenges"
  on public.challenge_submissions for insert to authenticated
  with check (
    teen_id = (select auth.uid())
    and (select private.current_user_role()) = 'teen'
    and (select private.current_family_id()) is not null
    and exists (
      select 1
      from public.challenges c
      where c.id = challenge_id
        and c.status = 'open'
        and c.deadline >= (now() at time zone 'Asia/Muscat')::date
    )
  );

create policy "Teens edit their own submission"
  on public.challenge_submissions for update to authenticated
  using (teen_id = (select auth.uid()))
  with check (teen_id = (select auth.uid()));

create policy "Teens withdraw their own submission"
  on public.challenge_submissions for delete to authenticated
  using (teen_id = (select auth.uid()));
