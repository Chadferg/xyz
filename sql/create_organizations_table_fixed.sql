-- Create organizations table (fixed version without TABLESPACE)
CREATE TABLE IF NOT EXISTS public.organizations (
  name character varying(255) not null,
  sector_id uuid null,
  is_active boolean null default true,
  is_template boolean null default false,
  created_at timestamp without time zone null default now(),
  updated_at timestamp without time zone null default now(),
  id uuid not null default gen_random_uuid (),
  supabase_url text null,
  supabase_anon_key text null,
  supabase_service_key text null,
  constraint organisations_pkey primary key (id),
  constraint organisations_name_key unique (name),
  constraint organisations_sector_id_fkey foreign KEY (sector_id) references sectors (sector_id)
);

create index IF not exists idx_organisations_sector_id on public.organizations using btree (sector_id);

create index IF not exists idx_organisations_active on public.organizations using btree (is_active);

create index IF not exists idx_organisations_id on public.organizations using btree (id);

create index IF not exists idx_organizations_supabase_url on public.organizations using btree (supabase_url);

-- Note: The trigger function needs to be created first
-- create trigger update_organisations_timestamp BEFORE
-- update on organizations for EACH row
-- execute FUNCTION update_organisations_updated_at ();
