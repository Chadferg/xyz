import { createClient } from '@supabase/supabase-js';

// Use service key from .env
const supabaseUrl = 'https://mseizswoiwyewsidknta.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcyNTM1MTA2MCwiZXhwIjoyMDQwOTI3MDYwfQ.7UmcdZK07uYAFowRg8E_dM0xfbYTF8D7RojBFMdDfe0';

const supabase = createClient(supabaseUrl, supabaseKey);

async function getTableStructure() {
  try {
    const { data, error } = await supabase
      .from('agent_tracking')
      .select('*')
      .limit(1);

    if (error) {
      console.error('Error:', error);
      return;
    }

    if (data && data.length > 0) {
      console.log('Agent Tracking Table Structure:');
      console.log(Object.keys(data[0]));
    } else {
      console.log('Table exists but is empty');
    }
  } catch (err) {
    console.error('Failed to query table:', err);
  }
}

getTableStructure();
