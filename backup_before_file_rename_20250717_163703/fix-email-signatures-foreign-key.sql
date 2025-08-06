-- Remove foreign key constraint from email_signatures table
-- This allows development users that don't exist in the users table

-- First, check if the constraint exists and drop it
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

-- Verify the constraint is removed
SELECT 
    constraint_name, 
    table_name, 
    constraint_type 
FROM information_schema.table_constraints 
WHERE table_name = 'email_signatures' 
AND constraint_type = 'FOREIGN KEY';
