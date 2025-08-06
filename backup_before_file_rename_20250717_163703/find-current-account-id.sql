-- SQL to find your current account ID
-- Run this in Supabase SQL Editor to find your account ID

-- Method 1: Check if you have any existing emails and what account_id they use
SELECT DISTINCT user_id, account_id, COUNT(*) as email_count
FROM public.emails 
WHERE user_id = '22564dd8-9bcb-41c3-acc5-569e87551fd1'
GROUP BY user_id, account_id
ORDER BY email_count DESC;

-- Method 2: Check user_management table for account relationships
SELECT user_id, email, employer, created_at
FROM public.user_management 
WHERE user_id = '22564dd8-9bcb-41c3-acc5-569e87551fd1';

-- Method 3: Skip accounts table (doesn't exist)
-- SELECT id, name, created_at FROM public.accounts - table doesn't exist

-- Method 4: Check for any email_accounts or user_accounts table
SELECT * FROM information_schema.tables 
WHERE table_name LIKE '%account%' 
AND table_schema = 'public';

-- Method 5: Show all account_ids in the emails table to see what's available
SELECT DISTINCT account_id, COUNT(*) as email_count
FROM public.emails 
GROUP BY account_id
ORDER BY email_count DESC
LIMIT 10;

-- Method 6: Check if there are any existing emails for your user (non-test emails)
SELECT id, account_id, subject, sender_email, created_at
FROM public.emails 
WHERE user_id = '22564dd8-9bcb-41c3-acc5-569e87551fd1'
AND sender_email NOT LIKE '%@simandou.com'
ORDER BY created_at DESC
LIMIT 5;
