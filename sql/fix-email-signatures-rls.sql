-- Fix RLS policies for email_signatures table to allow development access

-- First, check current policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies 
WHERE tablename = 'email_signatures';

-- Drop existing restrictive policies
DROP POLICY IF EXISTS "Users can view their own signatures" ON public.email_signatures;
DROP POLICY IF EXISTS "Users can insert their own signatures" ON public.email_signatures;
DROP POLICY IF EXISTS "Users can update their own signatures" ON public.email_signatures;
DROP POLICY IF EXISTS "Users can delete their own signatures" ON public.email_signatures;

-- Create more permissive policies for development
CREATE POLICY "Allow all operations for development" 
ON public.email_signatures
FOR ALL 
USING (true)
WITH CHECK (true);

-- Alternative: Create specific policies that work with development user
-- CREATE POLICY "Users can view signatures" 
-- ON public.email_signatures
-- FOR SELECT USING (true);

-- CREATE POLICY "Users can insert signatures" 
-- ON public.email_signatures
-- FOR INSERT WITH CHECK (true);

-- CREATE POLICY "Users can update signatures" 
-- ON public.email_signatures
-- FOR UPDATE USING (true);

-- CREATE POLICY "Users can delete signatures" 
-- ON public.email_signatures
-- FOR DELETE USING (true);

-- Verify the new policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies 
WHERE tablename = 'email_signatures';

-- Test insert to verify it works
INSERT INTO public.email_signatures (user_id, type, content, is_default)
VALUES ('12345678-1234-1234-1234-123456789012', 'test', 'Test signature content', false)
ON CONFLICT DO NOTHING;

-- Clean up test data
DELETE FROM public.email_signatures WHERE type = 'test';

RAISE NOTICE 'RLS policies updated successfully for email_signatures table';
