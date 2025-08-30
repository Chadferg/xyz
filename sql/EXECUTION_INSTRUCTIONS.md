# Database Setup Execution Instructions

## Problem Summary
The petty cash system has a foreign key constraint error where constraints point to a non-existent `users` table instead of the correct `user_management` table.

## Quick Fix Solution (Recommended)

If your petty cash table already exists but has constraint issues, simply run:

### Step 1: Run the Foreign Key Constraint Fix
Execute the following SQL script directly in your database:

```sql
-- Copy and paste the contents of: sql/fix_petty_cash_user_constraints.sql
```

### Step 2: Verify the Fix
After running the fix, verify with:

```sql
-- Check foreign key constraints are correct
SELECT 
    tc.constraint_name,
    kcu.column_name,
    tc2.table_name as referenced_table,
    kcu2.column_name as referenced_column
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.referential_constraints rc ON tc.constraint_name = rc.constraint_name
JOIN information_schema.table_constraints tc2 ON rc.unique_constraint_name = tc2.constraint_name
JOIN information_schema.key_column_usage kcu2 ON tc2.constraint_name = kcu2.constraint_name
WHERE tc.table_name = 'petty_cash' 
AND tc.constraint_type = 'FOREIGN KEY'
AND kcu.column_name IN ('user_id', 'approver_id');
```

Expected output should show constraints pointing to `user_management` table.

### Step 3: Test with Data
Once constraints are fixed, test by populating data:

```sql
-- Copy and paste the contents of: sql/populate_petty_cash_test_data.sql
```

## Full Setup Instructions (From Scratch)

If setting up the complete system from scratch, execute these files in order by copying and pasting their contents:

### 1. User Management Test Data
```sql
-- Copy and paste contents of: sql/populate_user_management_test_data.sql
```

### 2. Create Petty Cash Table  
```sql
-- Copy and paste contents of: sql/create_petty_cash_table.sql
```

### 3. Fix Foreign Key Constraints
```sql
-- Copy and paste contents of: sql/fix_petty_cash_user_constraints.sql
```

### 4. Populate Petty Cash Test Data
```sql
-- Copy and paste contents of: sql/populate_petty_cash_test_data.sql
```

### 5. Continue with Approval System (Optional)
```sql
-- Copy and paste contents of: sql/create_approval_system_tables.sql
-- Copy and paste contents of: sql/populate_approval_system_test_data.sql
```

### 6. Legacy System Extensions (Optional)
```sql
-- Copy and paste contents of: sql/legacy_system_extensions.sql
```

## Important Notes

1. **The `\i` command only works in psql command line** - it doesn't work in web-based SQL editors like Supabase
2. **Copy and paste the actual SQL content** from each file instead of using `\i`
3. **Run each script completely** before moving to the next one
4. **Check for errors** after each step and resolve before continuing
5. **User management data must exist first** before creating petty cash constraints

## Files You Need

The key files for the foreign key fix are:
- `sql/fix_petty_cash_user_constraints.sql` - **Main fix script**
- `sql/populate_user_management_test_data.sql` - Required user data
- `sql/populate_petty_cash_test_data.sql` - Test data to verify fix

## Expected Results

After running the fix:
- ✅ Foreign key constraints point to `user_management` table
- ✅ No more "Key not present in table users" errors  
- ✅ Petty cash test data inserts successfully
- ✅ 20 test petty cash records created with 9 test users
