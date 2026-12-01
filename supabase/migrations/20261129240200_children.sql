-- Parent-managed child profiles (ages 7-12).
--
-- GATED: this table exists so the feature is built and testable, but it is
-- kept behind an application flag (CHILD_ACCOUNTS_ENABLED, default off).
-- It must not be enabled for real children before Omani legal and educator
-- review — minors' data, parental consent, and content safety.
--
-- Design for safety: a child has NO login of their own and no independent
-- data collection. A child is a record a parent keeps — a name, an age
-- band, and the family's agreed screen minutes — managed only by a parent
-- in the same family. Every write goes through a function that reads the
-- caller's own family, so a parent can never touch another family's child.

create table public.children (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families (id) on delete cascade,
  display_name text not null check (length(display_name) between 1 and 60),
  age_band public.age_band not null,
  weekday_minutes int not null default 60 check (weekday_minutes between 0 and 1440),
  weekend_minutes int not null default 90 check (weekend_minutes between 0 and 1440),
  created_by uuid not null references public.profiles (id),
  created_at timestamptz not null default now()
);

create index children_family_idx on public.children (family_id);

-- The caller's profile, required to be a parent who belongs to a family.
create function private.require_parent()
returns public.profiles
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  caller public.profiles;
begin
  select * into caller from public.profiles where id = (select auth.uid());
  if not found or caller.role <> 'parent' or caller.family_id is null then
    raise exception 'masar:parents_only';
  end if;
  return caller;
end;
$$;

revoke all on function private.require_parent() from public, anon;

create function public.add_child(child_name text, band public.age_band)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller public.profiles := private.require_parent();
  new_id uuid;
begin
  if child_name is null or length(btrim(child_name)) = 0 then
    raise exception 'masar:invalid_name';
  end if;
  insert into public.children (family_id, display_name, age_band, created_by)
  values (caller.family_id, btrim(child_name), band, caller.id)
  returning id into new_id;
  return new_id;
end;
$$;

create function public.update_child(
  child uuid,
  child_name text,
  band public.age_band,
  weekday int,
  weekend int
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller public.profiles := private.require_parent();
begin
  if child_name is null or length(btrim(child_name)) = 0 then
    raise exception 'masar:invalid_name';
  end if;
  if weekday is null or weekend is null
     or weekday not between 0 and 1440 or weekend not between 0 and 1440 then
    raise exception 'masar:invalid_limit';
  end if;

  update public.children
  set display_name = btrim(child_name),
      age_band = band,
      weekday_minutes = weekday,
      weekend_minutes = weekend
  where id = child and family_id = caller.family_id;

  if not found then
    raise exception 'masar:not_your_child';
  end if;
end;
$$;

create function public.remove_child(child uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller public.profiles := private.require_parent();
begin
  delete from public.children where id = child and family_id = caller.family_id;
  if not found then
    raise exception 'masar:not_your_child';
  end if;
end;
$$;

revoke all on function public.add_child(text, public.age_band) from public, anon;
revoke all on function public.update_child(uuid, text, public.age_band, int, int) from public, anon;
revoke all on function public.remove_child(uuid) from public, anon;
grant execute on function public.add_child(text, public.age_band) to authenticated;
grant execute on function public.update_child(uuid, text, public.age_band, int, int) to authenticated;
grant execute on function public.remove_child(uuid) to authenticated;

alter table public.children enable row level security;
revoke all on public.children from anon, authenticated;
grant select on public.children to authenticated;

-- Only a parent in the child's family may read it.
create policy "Parents read the children in their family"
  on public.children for select to authenticated
  using (
    exists (
      select 1 from public.profiles me
      where me.id = (select auth.uid())
        and me.role = 'parent'
        and me.family_id = children.family_id
    )
  );
