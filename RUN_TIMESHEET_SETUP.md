# Timesheet System Setup Instructions

## Overview
This document provides instructions for setting up the timesheet system by creating the required database table and inserting sample data.

## Prerequisites
- Access to the Supabase project
- Supabase SQL Editor access
- Service role key for the Supabase project

## Setup Steps

### 1. Create the Timesheet Descriptions Table

1. Open your Supabase project dashboard
2. Navigate to the SQL Editor
3. Copy and paste the contents of `sql/create_timesheet_descriptions_table.sql`
4. Execute the SQL script

This will:
- Create the `timesheet_descriptions` table
- Add necessary indexes for performance
- Create a trigger to automatically update timestamps
- Insert sample data for testing

**Note**: The script has been updated to work with the current projects table structure which uses `project_type` instead of `status`.

### 2. Verify the Table Creation

After running the script, you can verify the table was created by running this query in the Supabase SQL Editor:

```sql
SELECT * FROM timesheet_descriptions LIMIT 10;
```

You should see the sample data that was inserted.

### 3. Test the Timesheet Page

1. Open the timesheet page in your browser
2. You should see:
   - A "Total" column in the timesheet grid showing the sum of hours
   - A project dropdown in the "Add Task" section
   - Task description dropdowns that populate based on the selected project
3. Try adding a new task and verify the total hours are calculated correctly

### 4. Troubleshooting

If you encounter issues:

1. **Table already exists**: The script uses `IF NOT EXISTS` so it's safe to run multiple times
2. **Foreign key constraint errors**: Make sure the projects table has data before running the script
3. **Permission errors**: Ensure you're using a service role key with proper permissions

### 5. Next Steps

After successful setup:
1. Test all functionality in the timesheet page
2. Create additional task descriptions as needed for your projects
3. Consider adding more sample data for testing different scenarios

## Additional Information

For more details about the implementation, see:
- `README-TIMESHEET-UPDATES.md` - Complete documentation of changes
- `client/src/pages/00106-timesheet/components/00106-timesheet-page.js` - Frontend implementation
