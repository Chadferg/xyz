-- Check the current structure of user_management table
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'user_management' 
ORDER BY ordinal_position;

-- Check if the table exists at all
SELECT EXISTS (
   SELECT FROM information_schema.tables 
   WHERE table_name = 'user_management'
);

-- If it exists, show sample data
SELECT * FROM user_management LIMIT 5;
