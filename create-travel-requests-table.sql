-- Create travel_requests table
create table if not exists public.travel_requests (
  id uuid not null default gen_random_uuid (),
  user_id uuid null,
  purpose character varying(100) not null,
  destination character varying(255) not null,
  start_date date not null,
  end_date date not null,
  travelers text[] null default '{}'::text[],
  transport_mode character varying(50) not null,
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
  status character varying(20) null default 'pending'::character varying,
  submitted_at timestamp with time zone null default now(),
  approved_at timestamp with time zone null,
  created_at timestamp with time zone null default now(),
  updated_at timestamp with time zone null default now(),
  constraint travel_requests_pkey primary key (id),
  constraint travel_requests_user_id_fkey foreign KEY (user_id) references auth.users (id) on delete CASCADE
) TABLESPACE pg_default;

-- Create indexes
create index IF not exists idx_travel_requests_user_id on public.travel_requests using btree (user_id) TABLESPACE pg_default;
create index IF not exists idx_travel_requests_status on public.travel_requests using btree (status) TABLESPACE pg_default;
create index IF not exists idx_travel_requests_dates on public.travel_requests using btree (start_date, end_date) TABLESPACE pg_default;

-- Enable RLS
alter table public.travel_requests enable row level security;

-- Create policies for RLS
-- Drop existing policies if they exist
DO $$ 
BEGIN
  DROP POLICY IF EXISTS "Users can view their own travel requests" ON public.travel_requests;
  DROP POLICY IF EXISTS "Users can insert their own travel requests" ON public.travel_requests;
  DROP POLICY IF EXISTS "Users can update their own travel requests" ON public.travel_requests;
  DROP POLICY IF EXISTS "Users can delete their own travel requests" ON public.travel_requests;
END $$;

-- Create new policies
create policy "Users can view their own travel requests" on public.travel_requests
  for select using (auth.uid() = user_id);

create policy "Users can insert their own travel requests" on public.travel_requests
  for insert with check (auth.uid() = user_id);

create policy "Users can update their own travel requests" on public.travel_requests
  for update using (auth.uid() = user_id);

create policy "Users can delete their own travel requests" on public.travel_requests
  for delete using (auth.uid() = user_id);

-- Grant permissions
grant usage on schema public to anon, authenticated;
grant all on table public.travel_requests to anon, authenticated;
