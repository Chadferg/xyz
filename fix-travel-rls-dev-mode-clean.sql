-- Fix Travel Arrangements RLS Policies - Clean Version
-- This script cleans up duplicate policies and applies proper RLS policies for development mode

-- Drop ALL existing policies to clean up duplicates
DO $$ 
BEGIN
  -- Drop all policies on travel_requests
  DROP POLICY IF EXISTS "Users can view their own travel requests" ON public.travel_requests;
  DROP POLICY IF EXISTS "Users can insert their own travel requests" ON public.travel_requests;
  DROP POLICY IF EXISTS "Users can update their own travel requests" ON public.travel_requests;
  DROP POLICY IF EXISTS "Users can delete their own travel requests" ON public.travel_requests;
  
  -- Drop all policies on travel_templates (including duplicates)
  DROP POLICY IF EXISTS "Users can view their own travel templates" ON public.travel_templates;
  DROP POLICY IF EXISTS "Users can insert their own travel templates" ON public.travel_templates;
  DROP POLICY IF EXISTS "Users can update their own travel templates" ON public.travel_templates;
  DROP POLICY IF EXISTS "Users can delete their own travel templates" ON public.travel_templates;
  DROP POLICY IF EXISTS "Users can view their own templates" ON public.travel_templates;
  DROP POLICY IF EXISTS "Users can insert their own templates" ON public.travel_templates;
  DROP POLICY IF EXISTS "Users can update their own templates" ON public.travel_templates;
  DROP POLICY IF EXISTS "Users can delete their own templates" ON public.travel_templates;
END $$;

-- Create clean, consistent policies for travel_requests
create policy "Users can view their own travel requests" on public.travel_requests
  for select using (
    -- Allow access to own records
    auth.uid() = user_id 
    -- OR allow access to NULL user_id records (for development/test data)
    OR user_id IS NULL
  );

create policy "Users can insert their own travel requests" on public.travel_requests
  for insert with check (
    -- Allow insert of own records
    auth.uid() = user_id 
    -- OR allow insert with NULL user_id (for development)
    OR user_id IS NULL
  );

create policy "Users can update their own travel requests" on public.travel_requests
  for update using (
    -- Allow update of own records
    auth.uid() = user_id 
    -- OR allow update of NULL user_id records (for development)
    OR user_id IS NULL
  );

create policy "Users can delete their own travel requests" on public.travel_requests
  for delete using (
    -- Allow delete of own records
    auth.uid() = user_id 
    -- OR allow delete of NULL user_id records (for development)
    OR user_id IS NULL
  );

-- Create clean, consistent policies for travel_templates
create policy "Users can view their own travel templates" on public.travel_templates
  for select using (
    -- Allow access to own records
    auth.uid() = user_id 
    -- OR allow access to NULL user_id records (for development/test data)
    OR user_id IS NULL
  );

create policy "Users can insert their own travel templates" on public.travel_templates
  for insert with check (
    -- Allow insert of own records
    auth.uid() = user_id 
    -- OR allow insert with NULL user_id (for development)
    OR user_id IS NULL
  );

create policy "Users can update their own travel templates" on public.travel_templates
  for update using (
    -- Allow update of own records
    auth.uid() = user_id 
    -- OR allow update of NULL user_id records (for development)
    OR user_id IS NULL
  );

create policy "Users can delete their own travel templates" on public.travel_templates
  for delete using (
    -- Allow delete of own records
    auth.uid() = user_id 
    -- OR allow delete of NULL user_id records (for development)
    OR user_id IS NULL
  );

-- Verify the changes
SELECT 'RLS policies cleaned and updated for travel_requests' as status;
SELECT 'RLS policies cleaned and updated for travel_templates' as status;

-- Show current policy names (should be clean now)
SELECT tablename, policyname 
FROM pg_policies 
WHERE tablename IN ('travel_requests', 'travel_templates')
ORDER BY tablename, policyname;