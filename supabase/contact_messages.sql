-- Claimatic contact form: one row per message. Run this once in the Supabase dashboard (SQL Editor -> New query -> Run).

create table if not exists public.contact_messages (
  id          uuid primary key default gen_random_uuid(),   -- primary key: every message gets its own id
  created_at  timestamptz not null default now(),
  name        text not null check (char_length(name)    between 1 and 120),
  email       text not null check (char_length(email)   between 3 and 254),
  message     text not null check (char_length(message) between 5 and 4000),
  source      text not null default 'contact-page'
);

-- Row-Level Security ON: with RLS enabled and no policy, nobody using the public key can do anything.
alter table public.contact_messages enable row level security;

-- The only thing the public (anon) key may do is ADD a message.
-- There is deliberately NO select, update or delete policy, so the public key cannot read anyone's message.
-- The owner reads the rows in the Supabase dashboard (Table Editor), which uses a privileged role.
drop policy if exists "anyone can send a message" on public.contact_messages;
create policy "anyone can send a message"
  on public.contact_messages
  for insert
  to anon
  with check (true);

-- Check (optional): this should show rowsecurity = true.
-- select tablename, rowsecurity from pg_tables where tablename = 'contact_messages';
