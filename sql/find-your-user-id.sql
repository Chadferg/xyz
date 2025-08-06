-- SQL to find your actual user ID from existing data
-- Run this in Supabase SQL Editor to find your user ID

-- Check what user IDs exist in your emails table
SELECT DISTINCT user_id, account_id, COUNT(*) as email_count
FROM public.emails 
GROUP BY user_id, account_id
ORDER BY email_count DESC;

-- Check what user IDs exist in user management table (if it exists)
SELECT user_id, email, role, employer, created_at
FROM public.user_management 
ORDER BY created_at DESC
LIMIT 10;

-- Check auth.users table for actual Supabase users
SELECT id, email, created_at, last_sign_in_at
FROM auth.users 
ORDER BY last_sign_in_at DESC NULLS LAST
LIMIT 10;

-- Show sample of existing emails to see the pattern
SELECT id, user_id, account_id, subject, sender_email, created_at
FROM public.emails 
ORDER BY created_at DESC
LIMIT 5;
