-- Daily tasks ("مهامي").
--
-- A teen plans and completes their own day. Tasks carry no points and
-- need no approval. Parents in the same family can read a teen's tasks
-- but can never change them.

create type public.task_category as enum ('study', 'home', 'sport', 'play', 'prayer');

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  teen_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 60),
  category public.task_category not null,
  task_date date not null,
  scheduled_time time not null,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create index tasks_teen_date_idx on public.tasks (teen_id, task_date);

alter table public.tasks enable row level security;

revoke all on public.tasks from anon, authenticated;

-- teen_id is not insertable or updatable: it always comes from the
-- column default, the caller's own id.
grant select, delete on public.tasks to authenticated;
grant insert (title, category, task_date, scheduled_time) on public.tasks to authenticated;
grant update (title, category, task_date, scheduled_time, completed_at) on public.tasks to authenticated;

create policy "Teens read their own tasks"
  on public.tasks for select to authenticated
  using (teen_id = (select auth.uid()));

create policy "Parents read the tasks of teens in their family"
  on public.tasks for select to authenticated
  using (private.is_parent_of(teen_id));

-- Only a teen who has joined a family can plan tasks.
create policy "Teens in a family add their own tasks"
  on public.tasks for insert to authenticated
  with check (
    teen_id = (select auth.uid())
    and (select private.current_user_role()) = 'teen'
    and (select private.current_family_id()) is not null
  );

create policy "Teens update their own tasks"
  on public.tasks for update to authenticated
  using (teen_id = (select auth.uid()))
  with check (teen_id = (select auth.uid()));

create policy "Teens delete their own tasks"
  on public.tasks for delete to authenticated
  using (teen_id = (select auth.uid()));
