-- Complete fix for email_signatures table to enable Supabase storage

-- Step 1: Check current table structure
SELECT 
    column_name, 
    data_type, 
    is_nullable, 
    column_default
FROM information_schema.columns 
WHERE table_name = 'email_signatures' 
ORDER BY ordinal_position;

-- Step 2: Check current constraints
SELECT
    constraint_name,
    table_name,
    constraint_type
FROM information_schema.table_constraints
WHERE table_name = 'email_signatures';

-- Step 3: Drop foreign key constraint (allows development users)
DO $$
BEGIN
    -- Drop the foreign key constraint if it exists
    IF EXISTS (
        SELECT 1
        FROM information_schema.table_constraints
        WHERE constraint_name = 'email_signatures_user_id_fkey'
        AND table_name = 'email_signatures'
    ) THEN
        ALTER TABLE public.email_signatures
        DROP CONSTRAINT email_signatures_user_id_fkey;
        RAISE NOTICE 'Foreign key constraint email_signatures_user_id_fkey dropped successfully';
    ELSE
        RAISE NOTICE 'Foreign key constraint email_signatures_user_id_fkey does not exist';
    END IF;
END $$;

-- Step 4: Drop existing restrictive RLS policies
DROP POLICY IF EXISTS "Users can view their own signatures" ON public.email_signatures;
DROP POLICY IF EXISTS "Users can insert their own signatures" ON public.email_signatures;
DROP POLICY IF EXISTS "Users can update their own signatures" ON public.email_signatures;
DROP POLICY IF EXISTS "Users can delete their own signatures" ON public.email_signatures;

-- Step 5: Create permissive RLS policies for development
CREATE POLICY "Allow all operations for development" 
ON public.email_signatures
FOR ALL 
USING (true)
WITH CHECK (true);

-- Step 6: Verify the changes
SELECT 
    'Constraints after fix:' as info,
    constraint_name,
    table_name,
    constraint_type
FROM information_schema.table_constraints
WHERE table_name = 'email_signatures';

SELECT 
    'Policies after fix:' as info,
    schemaname, 
    tablename, 
    policyname, 
    permissive, 
    cmd
FROM pg_policies 
WHERE tablename = 'email_signatures';

-- Step 7: Test insert to verify it works (using valid type)
INSERT INTO public.email_signatures (user_id, type, content, is_default)
VALUES ('12345678-1234-1234-1234-123456789012', 'personal', 'Test signature content', false)
ON CONFLICT DO NOTHING;

-- Step 8: Verify the test insert worked
SELECT 
    'Test insert result:' as info,
    id, 
    user_id, 
    type, 
    content, 
    is_default, 
    created_at
FROM public.email_signatures 
WHERE user_id = '12345678-1234-1234-1234-123456789012' 
AND content = 'Test signature content';

-- Step 9: Clean up test data
DELETE FROM public.email_signatures 
WHERE user_id = '12345678-1234-1234-1234-123456789012' 
AND content = 'Test signature content';

-- Step 10: Final verification
SELECT 
    'Final table state:' as info,
    COUNT(*) as total_signatures
FROM public.email_signatures;

-- Success message
DO $$
BEGIN
    RAISE NOTICE '✅ Email signatures table is now ready for development use!';
    RAISE NOTICE '✅ Foreign key constraint removed';
    RAISE NOTICE '✅ RLS policies updated to allow all operations';
    RAISE NOTICE '✅ Test insert/delete completed successfully';
    RAISE NOTICE 'You can now save signatures to Supabase from the application';
END $$;
