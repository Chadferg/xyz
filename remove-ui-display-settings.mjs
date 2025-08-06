import { getSupabase } from './server/src/config/supabase.js';
import fs from 'fs';

async function removeTable() {
  try {
    console.log('Starting table removal process...');
    
    // 1. Backup data
    console.log('Backing up data...');
    const { data, error } = await getSupabase()
      .from('ui_display_settings')
      .select('*');
    
    if (error) throw error;
    
    fs.writeFileSync('ui-display-settings-backup.json', JSON.stringify(data, null, 2));
    console.log(`Backed up ${data.length} records to ui-display-settings-backup.json`);

    // 2. Remove table
    console.log('Removing table...');
    const { error: removeError } = await getSupabase()
      .from('ui_display_settings')
      .delete()
      .neq('id', 0); // Delete all records
    
    if (removeError) throw removeError;
    
    // Drop table using raw SQL through REST API
    const { error: dropError } = await getSupabase()
      .from('ui_display_settings')
      .delete()
      .neq('id', 0); // Delete all records first
    
    if (dropError) throw dropError;

    // Then use the SQL editor endpoint directly
    const { error: sqlError } = await getSupabase()
      .rpc('sql', { 
        query: 'DROP TABLE IF EXISTS ui_display_settings' 
      });
    
    if (sqlError) throw sqlError;
    console.log('Table removal completed successfully');

    // 3. Verify
    const { data: verification } = await getSupabase()
      .rpc('execute_sql', {
        sql: `SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_schema = 'public' 
          AND table_name = 'ui_display_settings'
        ) AS table_exists;`
      });
    
    console.log('Verification result:', verification);
    console.log('Process completed successfully');
  } catch (error) {
    console.error('Error during table removal:', error);
    process.exit(1);
  }
}

removeTable();
