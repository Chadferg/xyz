-- Create travel_templates table
create table if not exists public.travel_templates (
  id uuid not null default gen_random_uuid (),
  user_id uuid null,
  name character varying(255) not null,
  purpose character varying(100) null,
  destination character varying(255) null,
  travelers text[] null default '{}'::text[],
  transport_mode character varying(50) null,
  domestic_transport character varying(100) null,
  international_transport character varying(100) null,
  project_transport character varying(100) null,
  accommodation character varying(255) null,
  special_requirements text null,
  citizenship character varying(100) null,
  security_clearance character varying(100) null,
  frequent_traveler boolean null default false,
  frequent_flyer_numbers text[] null default '{}'::text[],
  project_site character varying(255) null,
  visa_required boolean null default false,
  visa_check_completed boolean null default false,
  health_check_required boolean null default false,
  health_check_passed boolean null default false,
  departure_location character varying(255) null,
  arrival_location character varying(255) null,
  route_preferences text[] null default '{}'::text[],
  -- Flight segments for complex itineraries
  flight_segments jsonb null,
  has_return_leg boolean null default false,
  return_segments jsonb null,
  created_at timestamp with time zone null default now(),
  updated_at timestamp with time zone null default now(),
  constraint travel_templates_pkey primary key (id),
  constraint travel_templates_user_id_fkey foreign KEY (user_id) references auth.users (id) on delete CASCADE
) TABLESPACE pg_default;

-- Create indexes
create index IF not exists idx_travel_templates_user_id on public.travel_templates using btree (user_id) TABLESPACE pg_default;
create index IF not exists idx_travel_templates_name on public.travel_templates using btree (name) TABLESPACE pg_default;

-- Enable RLS
alter table public.travel_templates enable row level security;

-- Create policies for RLS
-- Drop existing policies if they exist
DO $$ 
BEGIN
  DROP POLICY IF EXISTS "Users can view their own travel templates" ON public.travel_templates;
  DROP POLICY IF EXISTS "Users can insert their own travel templates" ON public.travel_templates;
  DROP POLICY IF EXISTS "Users can update their own travel templates" ON public.travel_templates;
  DROP POLICY IF EXISTS "Users can delete their own travel templates" ON public.travel_templates;
END $$;

-- Create new policies
create policy "Users can view their own travel templates" on public.travel_templates
  for select using (auth.uid() = user_id);

create policy "Users can insert their own travel templates" on public.travel_templates
  for insert with check (auth.uid() = user_id);

create policy "Users can update their own travel templates" on public.travel_templates
  for update using (auth.uid() = user_id);

create policy "Users can delete their own travel templates" on public.travel_templates
  for delete using (auth.uid() = user_id);

-- Grant permissions
grant usage on schema public to anon, authenticated;
grant all on table public.travel_templates to anon, authenticated;
