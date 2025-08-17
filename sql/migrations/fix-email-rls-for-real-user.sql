-- Fix RLS for real authenticated user
-- Run this in Supabase SQL Editor to allow email access

-- First, check current RLS status
SELECT relname, relrowsecurity 
FROM pg_class 
WHERE relname = 'emails';

-- Check existing policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies 
WHERE tablename = 'emails' AND schemaname = 'public';

-- Drop existing policy if it exists
DROP POLICY IF EXISTS "Users can access their own emails" ON public.emails;

-- Create a policy to allow authenticated users to access their own emails
CREATE POLICY "Users can access their own emails" ON public.emails
FOR ALL USING (auth.uid() = user_id);

-- Alternative: If the above doesn't work, create a more permissive policy for testing
-- DROP POLICY IF EXISTS "Allow access for specific user" ON public.emails;
-- CREATE POLICY "Allow access for specific user" ON public.emails
-- FOR ALL USING (user_id = '22564dd8-9bcb-41c3-acc5-569e87551fd1');

-- Enable RLS if it's not already enabled
ALTER TABLE public.emails ENABLE ROW LEVEL SECURITY;

-- Test the access after creating policy
SELECT COUNT(*) as accessible_emails 
FROM public.emails 
WHERE user_id = '22564dd8-9bcb-41c3-acc5-569e87551fd1';

-- Show the emails to verify access
SELECT id, user_id, subject, sender_email, created_at
FROM public.emails 
WHERE user_id = '22564dd8-9bcb-41c3-acc5-569e87551fd1'
LIMIT 5;
