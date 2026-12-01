-- "رفيق صِلة" — the companion's conversations and messages.
--
-- Each member (teen or parent) has one private, rolling conversation with
-- the companion. The single most important rule here is privacy: a teen's
-- conversation is theirs alone. A parent can never read it, because the
-- platform's value is a space the teen can speak freely in — the opposite
-- of surveillance. Row-level security is scoped to the owner only, with no
-- parent-of exception anywhere in this file.

create type public.message_author as enum ('user', 'assistant');

-- ---------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------

create table public.agent_conversations (
  id uuid primary key default gen_random_uuid(),
  -- One conversation per member; the unique constraint enforces it.
  owner_id uuid not null unique references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  last_message_at timestamptz not null default now()
);

create table public.agent_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.agent_conversations (id) on delete cascade,
  author public.message_author not null,
  content text not null check (length(content) between 1 and 8000),
  created_at timestamptz not null default now()
);

create index agent_messages_conversation_idx
  on public.agent_messages (conversation_id, created_at);

-- ---------------------------------------------------------------------
-- Get-or-create the caller's conversation
-- ---------------------------------------------------------------------

-- Returns the caller's conversation id, creating it on first use. Runs as
-- definer so it may insert the row, but only ever for the calling member;
-- a visitor or a user without a family is refused.
create function public.companion_conversation()
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller public.profiles;
  conversation_id uuid;
begin
  select * into caller from public.profiles where id = (select auth.uid());
  if not found or caller.family_id is null then
    raise exception 'masar:members_only';
  end if;

  insert into public.agent_conversations (owner_id)
  values (caller.id)
  on conflict (owner_id) do nothing;

  select id into conversation_id
  from public.agent_conversations
  where owner_id = caller.id;

  return conversation_id;
end;
$$;

revoke all on function public.companion_conversation() from public, anon;
grant execute on function public.companion_conversation() to authenticated;

-- Keep the conversation's last_message_at current as messages arrive, so
-- conversations can be ordered by recency. Runs as definer because the app
-- has no update right on agent_conversations.
create function private.touch_conversation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.agent_conversations
  set last_message_at = now()
  where id = new.conversation_id;
  return new;
end;
$$;

create trigger touch_conversation_on_message
  after insert on public.agent_messages
  for each row execute function private.touch_conversation();

-- ---------------------------------------------------------------------
-- Row-level security — owner only, no parent access
-- ---------------------------------------------------------------------

alter table public.agent_conversations enable row level security;
alter table public.agent_messages enable row level security;

revoke all on public.agent_conversations from anon, authenticated;
revoke all on public.agent_messages from anon, authenticated;

-- Conversations are created only through companion_conversation(); the app
-- reads them but never inserts them directly, so it gets select only.
grant select on public.agent_conversations to authenticated;

-- The app appends both the member's message and the companion's reply, so
-- it may read and insert messages — but only the three columns it fills.
grant select, insert (conversation_id, author, content) on public.agent_messages to authenticated;

create policy "Members read their own conversation"
  on public.agent_conversations for select to authenticated
  using (owner_id = (select auth.uid()));

create policy "Members read messages in their own conversation"
  on public.agent_messages for select to authenticated
  using (
    exists (
      select 1 from public.agent_conversations c
      where c.id = agent_messages.conversation_id
        and c.owner_id = (select auth.uid())
    )
  );

create policy "Members append to their own conversation"
  on public.agent_messages for insert to authenticated
  with check (
    exists (
      select 1 from public.agent_conversations c
      where c.id = agent_messages.conversation_id
        and c.owner_id = (select auth.uid())
    )
  );
