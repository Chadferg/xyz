import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function checkTableStructure(tableName) {
  try {
    console.log(`Checking table structure for ${tableName}...`);
    
    // First, let's try to get any existing data
    const { data, error } = await supabase
      .from(tableName)
      .select('*')
      .limit(1);

    if (error) {
      console.error('Error:', error);
      return;
    }

    if (data && data.length > 0) {
      console.log(`Available columns in ${tableName}:`);
      console.log(Object.keys(data[0]));
      return;
    }

    console.log('Table appears empty. Trying to detect columns...');
    
    // Try common column names
    const commonColumns = [
      'id', 'agent_id', 'action', 'timestamp', 
      'details', 'created_at', 'updated_at'
    ];
    
    for (const column of commonColumns) {
      try {
        const { data: testData, error: testError } = await supabase
          .from(tableName)
          .select(column)
          .limit(1);
        
        if (!testError) {
          console.log(`✅ Column '${column}' exists`);
        } else {
          console.log(`❌ Column '${column}' does not exist`);
        }
      } catch (e) {
        console.log(`❌ Column '${column}' test failed`);
      }
    }

  } catch (error) {
    console.error('Error:', error);
  }
}

// Get table name from command line argument
const tableName = process.argv[2] || 'agent_tracking';
checkTableStructure(tableName);
