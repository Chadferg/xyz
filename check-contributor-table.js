import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkContributorTable() {
  try {
    console.log('Checking contributor table...');
    
    const { data, error } = await supabase
      .from('contributors')
      .select('id, name, github_username, email, created_at')
      .limit(1);

    if (error) {
      console.error('Error querying contributor table:', error);
      return;
    }

    if (data && data.length > 0) {
      console.log('✅ Contributor table has records. First record:');
      console.log(data[0]);
    } else {
      console.log('ℹ️ Contributor table is empty');
    }
  } catch (error) {
    console.error('Error:', error);
  }
}

checkContributorTable();
