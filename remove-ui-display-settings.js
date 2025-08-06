import { getSupabase } from './src/config/supabase.js';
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
      .rpc('execute_sql', { 
        sql: `
          DROP TABLE IF EXISTS public.ui_display_settings;
          SELECT COUNT(*) AS remaining_tables 
          FROM information_schema.tables 
          WHERE table_schema = 'public' 
          AND table_name = 'ui_display_settings';
        `
      });
    
    if (removeError) throw removeError;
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
