-- email_recipient_flatten_trigger.sql
-- Purpose: Flatten nested JSON-like recipient strings (e.g. [["x@y.com"]]) into a single plain email in emails.recipient_email.
-- Safe to run multiple times.

begin;

-- Function: attempt to extract first email from a nested array string or from "Name <email>" format
create or replace function public.flatten_primary_recipient(raw text)
returns text
language plpgsql immutable
as $$
declare
  s text := coalesce(raw, '');
  m text[];
  addr text;
begin
  -- 1) If looks like JSON array(s), strip outer brackets/quotes and take first token
  if s ~ '^\s*\[' then
    -- remove starting [[ and ending ]] or single level if present
    s := regexp_replace(s, '^\s*\[+', '', 'g');
    s := regexp_replace(s, '\]+\s*$', '', 'g');
    -- remove leading/trailing quotes/brackets/spaces
    s := regexp_replace(s, '^[\s"\[]+|[\s"\]]+$', '', 'g');
    -- split on "," and take first
    s := split_part(s, '","', 1);
    s := replace(s, '"', '');
    s := trim(s);
  end if;

  -- 2) Extract from "Name <email@domain>" if present
  select regexp_matches(s, '<([^>]+)>') into m;
  if m is not null and array_length(m,1) >= 1 then
    addr := m[1];
  else
    addr := s;
  end if;

  -- 3) Lowercase + trim
  addr := lower(trim(addr));

  -- 4) Validate contains "@"
  if position('@' in addr) = 0 then
    return null; -- leave trigger to skip if invalid
  end if;

  return addr;
end;
$$;

-- Trigger function: normalize recipient_email into a single plain address if it appears nested
create or replace function public.emails_flatten_recipient()
returns trigger
language plpgsql
as $$
declare
  flattened text;
begin
  if new.recipient_email is null then
    return new;
  end if;

  flattened := public.flatten_primary_recipient(new.recipient_email);

  if flattened is not null then
    new.recipient_email := flattened;
  end if;

  return new;
end;
$$;

-- Install trigger: run before insert/update so downstream normalization/resolution sees a clean value
drop trigger if exists trg_emails_flatten_recipient on public.emails;

create trigger trg_emails_flatten_recipient
before insert or update of recipient_email
on public.emails
for each row
execute function public.emails_flatten_recipient();

commit;

-- Validation (run manually as needed):
-- insert into public.emails (subject, sender_email, recipient_email, body_text, sent_date, message_id)
-- values ('Flatten test', 'sender@corp.com', '[["x@y.com"]]', 't', now(), 'flatten-test-001');
-- select recipient_email from public.emails where message_id='flatten-test-001';
