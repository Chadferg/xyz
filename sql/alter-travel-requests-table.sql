-- Add missing columns to existing travel_requests table
ALTER TABLE public.travel_requests 
ADD COLUMN IF NOT EXISTS flight_segments jsonb null;

ALTER TABLE public.travel_requests 
ADD COLUMN IF NOT EXISTS has_return_leg boolean null default false;

ALTER TABLE public.travel_requests 
ADD COLUMN IF NOT EXISTS return_segments jsonb null;

-- Add health check columns
ALTER TABLE public.travel_requests 
ADD COLUMN IF NOT EXISTS health_check_required boolean null default false;

ALTER TABLE public.travel_requests 
ADD COLUMN IF NOT EXISTS health_check_passed boolean null default false;
