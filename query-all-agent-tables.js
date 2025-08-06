import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://mseizswoiwyewsidknta.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcyNTM1MTA2MCwiZXhwIjoyMDQwOTI3MDYwfQ.7UmcdZK07uYAFowRg8E_dM0xfbYTF8D7RojBFMdDfe0';

const supabase = createClient(supabaseUrl, supabaseKey);

async function queryAllAgentTables() {
  const tables = ['agent_names', 'agent_modal_assignments', 'agents_tracking'];
  
  for (const tableName of tables) {
    console.log(`\n=== ${tableName.toUpperCase()} ===`);
    try {
      const { data, error } = await supabase
        .from(tableName)
        .select('*')
        .limit(10);

      if (error) {
        console.error(`Error querying ${tableName}:`, error.message);
        continue;
      }

      console.log(`Found ${data?.length || 0} rows`);
      if (data && data.length > 0) {
        console.log('Columns:', Object.keys(data[0]));
        console.log('Sample data:');
        data.forEach((row, index) => {
          console.log(`Row ${index + 1}:`, JSON.stringify(row, null, 2));
        });
      }
    } catch (err) {
      console.error(`Failed to query ${tableName}:`, err);
    }
  }
}

queryAllAgentTables();
