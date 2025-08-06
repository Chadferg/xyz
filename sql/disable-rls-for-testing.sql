-- Temporarily disable RLS for testing
-- Run this in Supabase SQL Editor to bypass authentication issues

-- Disable RLS on emails table temporarily
ALTER TABLE public.emails DISABLE ROW LEVEL SECURITY;

-- Verify RLS is disabled
SELECT relname, relrowsecurity 
FROM pg_class 
WHERE relname = 'emails';

-- Test that emails are now accessible without authentication
SELECT COUNT(*) as total_accessible_emails FROM public.emails;

-- Show the emails to verify they're accessible
SELECT id, user_id, subject, sender_email, is_read, is_sent, is_draft, created_at
FROM public.emails 
WHERE user_id = '22564dd8-9bcb-41c3-acc5-569e87551fd1'
ORDER BY created_at DESC;

-- Note: Remember to re-enable RLS later for production:
-- ALTER TABLE public.emails ENABLE ROW LEVEL SECURITY;
