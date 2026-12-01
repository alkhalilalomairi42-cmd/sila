-- Identity and families.
--
-- A profile is created for every auth user by a trigger. A family links
-- parents and teens. Parents create a family and share its invite code;
-- a teen can only join through that code, so a teen account is never
-- usable without a parent's involvement.
--
-- Clients never write these tables directly, except a profile's
-- display_name. Everything else goes through the functions below.

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- ---------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------

create type public.user_role as enum ('teen', 'parent');

create table public.families (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 60),
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.user_role not null,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 40),
  family_id uuid references public.families (id) on delete set null,
  created_at timestamptz not null default now()
);

create index profiles_family_id_idx on public.profiles (family_id);

-- Invite codes live apart from families so that no client role can ever
-- select them: the table has RLS enabled, no policies and no grants.
create table public.family_invites (
  family_id uuid primary key references public.families (id) on delete cascade,
  code text not null unique,
  rotated_at timestamptz not null default now()
);

-- Failed join attempts, used to throttle guessing of invite codes.
create table private.invite_attempts (
  user_id uuid not null references auth.users (id) on delete cascade,
  attempted_at timestamptz not null default now()
);

create index invite_attempts_user_time_idx
  on private.invite_attempts (user_id, attempted_at);

-- ---------------------------------------------------------------------
-- Helpers used by row-level security policies
-- ---------------------------------------------------------------------

-- Security definer so that policies on profiles can look up the caller's
-- own row without recursing into those same policies.
create function private.current_family_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select family_id from public.profiles where id = (select auth.uid());
$$;

create function private.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = ''
as $$
  select role from public.profiles where id = (select auth.uid());
$$;

-- True when the caller is a parent in the same family as the given teen.
create function private.is_parent_of(teen uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles as me
    join public.profiles as child on child.family_id = me.family_id
    where me.id = (select auth.uid())
      and me.role = 'parent'
      and child.id = teen
      and child.role = 'teen'
  );
$$;

-- Ten characters from an alphabet without look-alikes (no I, L, O, 0, 1),
-- about 49 bits. gen_random_uuid() is backed by the server's CSPRNG; the
-- bytes holding the UUID version and variant (6 and 8) are skipped.
create function private.generate_invite_code()
returns text
language plpgsql
volatile
set search_path = ''
as $$
declare
  alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  positions constant int[] := array[0, 1, 2, 3, 4, 5, 9, 10, 11, 12];
  bytes bytea := uuid_send(gen_random_uuid());
  position int;
  code text := '';
begin
  foreach position in array positions loop
    code := code || substr(alphabet, 1 + get_byte(bytes, position) % length(alphabet), 1);
  end loop;
  return code;
end;
$$;

revoke all on function private.current_family_id() from public;
revoke all on function private.current_user_role() from public;
revoke all on function private.is_parent_of(uuid) from public;
revoke all on function private.generate_invite_code() from public;
grant execute on function private.current_family_id() to authenticated;
grant execute on function private.current_user_role() to authenticated;
grant execute on function private.is_parent_of(uuid) to authenticated;

-- ---------------------------------------------------------------------
-- Profile creation
-- ---------------------------------------------------------------------

-- Sign-up must carry `role` and `display_name` in the user metadata.
-- An invalid role or name aborts the sign-up, so a user without a
-- profile can never exist.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_role text := new.raw_user_meta_data ->> 'role';
begin
  if requested_role is null or requested_role not in ('teen', 'parent') then
    raise exception 'masar:invalid_role';
  end if;

  insert into public.profiles (id, role, display_name)
  values (
    new.id,
    requested_role::public.user_role,
    btrim(coalesce(new.raw_user_meta_data ->> 'display_name', ''))
  );

  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- Family functions (the only write path for families and membership)
-- ---------------------------------------------------------------------

create function public.create_family(family_name text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller public.profiles;
  new_family_id uuid;
begin
  select * into caller
  from public.profiles
  where id = (select auth.uid())
  for update;

  if not found then
    raise exception 'masar:not_authenticated';
  end if;
  if caller.role <> 'parent' then
    raise exception 'masar:parents_only';
  end if;
  if caller.family_id is not null then
    raise exception 'masar:already_in_family';
  end if;

  insert into public.families (name)
  values (btrim(family_name))
  returning id into new_family_id;

  insert into public.family_invites (family_id, code)
  values (new_family_id, private.generate_invite_code());

  update public.profiles set family_id = new_family_id where id = caller.id;

  return new_family_id;
end;
$$;

-- Returns 'joined', 'invalid_code' or 'too_many_attempts'. Failures are
-- returned rather than raised so that the attempt record is kept: a
-- raised exception would roll it back and defeat the throttle.
create function public.join_family(invite_code text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  max_failed_attempts constant int := 5;
  attempt_window constant interval := interval '15 minutes';
  caller public.profiles;
  normalized_code text := upper(regexp_replace(coalesce(invite_code, ''), '[^A-Za-z0-9]', '', 'g'));
  target_family_id uuid;
  recent_failures int;
begin
  select * into caller
  from public.profiles
  where id = (select auth.uid())
  for update;

  if not found then
    raise exception 'masar:not_authenticated';
  end if;
  if caller.family_id is not null then
    raise exception 'masar:already_in_family';
  end if;

  delete from private.invite_attempts
  where user_id = caller.id
    and attempted_at <= now() - attempt_window;

  select count(*) into recent_failures
  from private.invite_attempts
  where user_id = caller.id
    and attempted_at > now() - attempt_window;

  if recent_failures >= max_failed_attempts then
    return 'too_many_attempts';
  end if;

  select family_id into target_family_id
  from public.family_invites
  where code = normalized_code;

  if target_family_id is null then
    insert into private.invite_attempts (user_id) values (caller.id);
    return 'invalid_code';
  end if;

  update public.profiles set family_id = target_family_id where id = caller.id;
  delete from private.invite_attempts where user_id = caller.id;

  return 'joined';
end;
$$;

create function public.get_family_invite_code()
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  caller public.profiles;
  current_code text;
begin
  select * into caller from public.profiles where id = (select auth.uid());

  if not found or caller.role <> 'parent' or caller.family_id is null then
    raise exception 'masar:parents_only';
  end if;

  select code into current_code
  from public.family_invites
  where family_id = caller.family_id;

  return current_code;
end;
$$;

-- Replaces the code, for when it has been shared too widely.
create function public.rotate_family_invite_code()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller public.profiles;
  new_code text := private.generate_invite_code();
begin
  select * into caller from public.profiles where id = (select auth.uid());

  if not found or caller.role <> 'parent' or caller.family_id is null then
    raise exception 'masar:parents_only';
  end if;

  update public.family_invites
  set code = new_code, rotated_at = now()
  where family_id = caller.family_id;

  return new_code;
end;
$$;

revoke all on function public.create_family(text) from public, anon;
revoke all on function public.join_family(text) from public, anon;
revoke all on function public.get_family_invite_code() from public, anon;
revoke all on function public.rotate_family_invite_code() from public, anon;
grant execute on function public.create_family(text) to authenticated;
grant execute on function public.join_family(text) to authenticated;
grant execute on function public.get_family_invite_code() to authenticated;
grant execute on function public.rotate_family_invite_code() to authenticated;

-- ---------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------

alter table public.families enable row level security;
alter table public.profiles enable row level security;
alter table public.family_invites enable row level security;
alter table private.invite_attempts enable row level security;

-- Grants are spelled out so the result does not depend on a project's
-- default privileges.
revoke all on public.families from anon, authenticated;
revoke all on public.profiles from anon, authenticated;
revoke all on public.family_invites from anon, authenticated;
revoke all on private.invite_attempts from anon, authenticated;

grant select on public.families to authenticated;
grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;

create policy "Members read their own family"
  on public.families for select to authenticated
  using (id = (select private.current_family_id()));

create policy "Users read themselves and their family members"
  on public.profiles for select to authenticated
  using (
    id = (select auth.uid())
    or family_id = (select private.current_family_id())
  );

create policy "Users update their own profile"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));
