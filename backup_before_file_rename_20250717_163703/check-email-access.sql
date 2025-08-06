-- SQL to check email access and RLS policies
-- Run this in Supabase SQL Editor to diagnose the issue

-- Check if emails exist in the table
SELECT COUNT(*) as total_emails FROM public.emails;

-- Check emails for our specific user
SELECT COUNT(*) as user_emails 
FROM public.emails 
WHERE user_id = '22564dd8-9bcb-41c3-acc5-569e87551fd1';

-- Check RLS status on emails table
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE tablename = 'emails' AND schemaname = 'public';

-- Alternative RLS check
SELECT relname, relrowsecurity 
FROM pg_class 
WHERE relname = 'emails';

-- Check RLS policies on emails table
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies 
WHERE tablename = 'emails' AND schemaname = 'public';

-- Try to select emails directly (this will show if RLS is blocking)
SELECT id, user_id, subject, sender_email, created_at
FROM public.emails 
WHERE user_id = '22564dd8-9bcb-41c3-acc5-569e87551fd1'
LIMIT 5;

-- Check if we can access emails without user filter
SELECT id, user_id, subject, sender_email, created_at
FROM public.emails 
LIMIT 5;

-- Check current user context (if any)
SELECT current_user, session_user;

-- Check if there are any auth.users
SELECT id, email, created_at 
FROM auth.users 
LIMIT 5;
