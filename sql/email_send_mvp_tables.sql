-- email_send_mvp_tables.sql
-- MVP data model for sending-side per docs/1300_03020_EMAIL_INTEGRATION_MVP.md

begin;

create extension if not exists pgcrypto;

-- 1) Root email_sends audit table
create table if not exists public.email_sends (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references public.user_management(user_id) on delete restrict,
  recipients_json jsonb not null default '[]'::jsonb,  -- array of userIds or emails as strings
  lists_json jsonb not null default '[]'::jsonb,       -- array of distribution list ids (strings/uuids)
  template_id text null,
  subject text not null,
  mode text not null default 'auto',                   -- 'auto' | 'attach' | 'link'
  sent_at timestamptz null,
  provider_message_id text null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_email_sends_actor on public.email_sends(actor_id);
create index if not exists idx_email_sends_sent_at on public.email_sends(sent_at desc);

-- 2) Per-document decisions (attachments/links)
create table if not exists public.email_send_attachments (
  id uuid primary key default gen_random_uuid(),
  email_send_id uuid not null references public.email_sends(id) on delete cascade,
  doc_id text not null,
  version_id text null,
  file_key text null,
  delivery_mode text not null,                         -- 'attach' | 'link'
  signed_url text null,
  expires_at timestamptz null,
  size_bytes bigint null,
  created_at timestamptz not null default now()
);

create index if not exists idx_email_send_attachments_send on public.email_send_attachments(email_send_id);
create index if not exists idx_email_send_attachments_doc on public.email_send_attachments(doc_id);

-- 3) Access logs for link opens
create table if not exists public.email_access_logs (
  id uuid primary key default gen_random_uuid(),
  email_send_id uuid not null references public.email_sends(id) on delete cascade,
  doc_id text not null,
  actor_id uuid null references public.user_management(user_id) on delete set null,
  accessed_at timestamptz not null default now(),
  ip text null,
  user_agent text null
);

create index if not exists idx_email_access_logs_send on public.email_access_logs(email_send_id);
create index if not exists idx_email_access_logs_doc on public.email_access_logs(doc_id);
create index if not exists idx_email_access_logs_actor on public.email_access_logs(actor_id);

commit;
