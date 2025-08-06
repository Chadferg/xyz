-- email_ingest_user_resolution_fix.sql
-- Purpose: Fix user_id resolution for n8n-ingested emails and add observability + backfill.
-- Safe to run multiple times (IF NOT EXISTS guards, CREATE OR REPLACE functions).

begin;

-- 0) Ensure required extensions
create extension if not exists pgcrypto;
create extension if not exists citext;

-- 1) Aliases table to support alternate/plus-addressed emails
create table if not exists public.user_email_aliases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.user_management(user_id) on delete cascade,
  email citext not null unique,
  normalized_email citext not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_user_email_aliases_user_id on public.user_email_aliases(user_id);
create index if not exists idx_user_email_aliases_normalized on public.user_email_aliases(normalized_email);

-- 2) Email normalization utility: lowercases, trims, strips "Name <email>", optional plus-address removal
create or replace function public.normalize_email_address(raw text, drop_plus boolean default true)
returns citext
language plpgsql immutable
as $$
declare
  source text := coalesce(raw, '');
  addr text;
  local_part text;
  domain_part text;
begin
  -- Attempt to extract address from "Name <email@domain>" pattern
  addr := regexp_replace(source, '.*<([^>]+)>', '\1');
  if addr is null or addr = '' or addr = source then
    addr := source;
  end if;

  addr := lower(trim(addr));

  -- Split local and domain
  local_part := split_part(addr, '@', 1);
  domain_part := split_part(addr, '@', 2);

  if domain_part = '' then
    return null;
  end if;

  if drop_plus then
    local_part := split_part(local_part, '+', 1);
  end if;

  return (local_part || '@' || domain_part)::citext;
end;
$$;

-- 3) User resolver: tries user_management.email, then user_email_aliases.normalized_email
create or replace function public.resolve_user_from_email_pair(sender text, recipient text)
returns uuid
language plpgsql stable
as $$
declare
  s citext := public.normalize_email_address(sender, true);
  r citext := public.normalize_email_address(recipient, true);
  uid uuid;
begin
  if s is not null then
    select um.user_id into uid
    from public.user_management um
    where lower(um.email) = s
    limit 1;
    if uid is not null then
      return uid;
    end if;

    select ua.user_id into uid
    from public.user_email_aliases ua
    where ua.normalized_email = s
    limit 1;
    if uid is not null then
      return uid;
    end if;
  end if;

  if r is not null then
    select um.user_id into uid
    from public.user_management um
    where lower(um.email) = r
    limit 1;
    if uid is not null then
      return uid;
    end if;

    select ua.user_id into uid
    from public.user_email_aliases ua
    where ua.normalized_email = r
    limit 1;
    if uid is not null then
      return uid;
    end if;
  end if;

  return null;
end;
$$;

-- 4) Add helper columns and debug column on emails
alter table public.emails
  add column if not exists sender_email_normalized citext,
  add column if not exists recipient_email_normalized citext,
  add column if not exists resolution_debug jsonb;

create index if not exists idx_emails_sender_norm on public.emails(sender_email_normalized);
create index if not exists idx_emails_recipient_norm on public.emails(recipient_email_normalized);

-- 5) Normalization trigger on emails
create or replace function public.emails_normalize_emails()
returns trigger
language plpgsql
as $$
begin
  new.sender_email_normalized := public.normalize_email_address(new.sender_email, true);
  new.recipient_email_normalized := public.normalize_email_address(new.recipient_email, true);
  return new;
end;
$$;

drop trigger if exists trg_emails_normalize on public.emails;

create trigger trg_emails_normalize
before insert or update of sender_email, recipient_email
on public.emails
for each row
execute function public.emails_normalize_emails();

-- 6) Autofill user_id trigger on emails
create or replace function public.emails_user_id_autofill()
returns trigger
language plpgsql
as $$
declare
  resolved_user uuid;
begin
  -- Do not override if explicitly set
  if new.user_id is not null then
    return new;
  end if;

  resolved_user := public.resolve_user_from_email_pair(new.sender_email, new.recipient_email);

  if resolved_user is not null then
    new.user_id := resolved_user;
    new.resolution_debug := null;
  else
    new.resolution_debug := jsonb_build_object(
      'sender_norm', public.normalize_email_address(new.sender_email, true),
      'recipient_norm', public.normalize_email_address(new.recipient_email, true),
      'attempted_at', now()
    );
  end if;

  -- Keep has_attachments coherent if attachment_count present
  if coalesce(new.attachment_count, 0) > 0 then
    new.has_attachments := true;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_emails_user_id_autofill on public.emails;

create trigger trg_emails_user_id_autofill
before insert or update of sender_email, recipient_email, user_id
on public.emails
for each row
execute function public.emails_user_id_autofill();

commit;

-- 7) Backfill (run separately after verifying schema functions created successfully)
-- Note: Execute these after the transaction above commits.

-- Normalize existing rows and resolve user_id for NULLs
update public.emails e
set sender_email_normalized = public.normalize_email_address(e.sender_email, true),
    recipient_email_normalized = public.normalize_email_address(e.recipient_email, true),
    user_id = coalesce(
      e.user_id,
      public.resolve_user_from_email_pair(e.sender_email, e.recipient_email)
    ),
    updated_at = now()
where e.user_id is null
   or e.sender_email_normalized is null
   or e.recipient_email_normalized is null;

-- Mark unresolved with debug payload
update public.emails e
set resolution_debug = jsonb_build_object(
  'sender_norm', public.normalize_email_address(e.sender_email, true),
  'recipient_norm', public.normalize_email_address(e.recipient_email, true),
  'attempted_at', now(),
  'note', 'still_unresolved_post_backfill'
)
where e.user_id is null
  and (e.resolution_debug is null or e.resolution_debug->>'note' is distinct from 'still_unresolved_post_backfill');

-- 8) Validation queries (copy/paste to inspect)
-- Count unresolved after backfill
-- select count(*) unresolved from public.emails where user_id is null;
-- Top unresolved sender domains
-- select split_part(sender_email_normalized::text, '@', 2) domain, count(*) cnt
-- from public.emails
-- where user_id is null and sender_email_normalized is not null
-- group by 1 order by 2 desc limit 20;
-- Sample unresolved
-- select id, sender_email, sender_email_normalized, recipient_email, recipient_email_normalized, resolution_debug
-- from public.emails
-- where user_id is null
-- order by created_at desc
-- limit 50;
