# Organisation IDs Column Migration

This migration adds the `organisation_ids` column to the `pages` table to support multi-organization access control.

## What this migration does

1. **Adds the `organisation_ids` column** - A TEXT array column to store multiple organization IDs
2. **Creates an index** - GIN index on `organisation_ids` for better query performance  
3. **Populates existing data** - Converts existing `organisation_id` values to array format
4. **Adds documentation** - Column comment explaining the purpose

## SQL Migration Script

The main migration script is located at: `sql/add_organisation_ids_column_clean.sql`
(The original file `sql/add_organisation_ids_column.sql` contains additional optional trigger code)

## How to apply the migration

### Option 1: Using the Node.js script (Recommended)

```bash
# Navigate to the server directory
cd server

# Run the migration script
node scripts/apply-organisation-ids-migration.js
```

### Option 2: Manual SQL execution

Execute the SQL statements in `sql/add_organisation_ids_column.sql` directly in your database management tool.

## Environment Variables Required

- `SUPABASE_URL` - Your Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY` - Your Supabase service role key

## What to expect after migration

- The `pages` table will have a new `organisation_ids` column
- Existing pages will have their `organisation_id` values converted to arrays in `organisation_ids`
- The application should no longer show "column pages.organisation_ids does not exist" errors
- Pages will be fetched from the database instead of falling back to mock data

## Troubleshooting

If you encounter any issues:

1. **Check environment variables** - Ensure `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are set
2. **Verify database connectivity** - Ensure your Supabase instance is accessible
3. **Check for existing column** - The script uses `IF NOT EXISTS` so it's safe to run multiple times

## Rollback

To rollback this migration, you would need to:

```sql
ALTER TABLE public.pages DROP COLUMN IF EXISTS organisation_ids;
```

**Note**: This will remove all data stored in the `organisation_ids` column.
