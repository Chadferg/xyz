import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

async function checkTable() {
  try {
    const { data, error } = await supabase
      .from('a_00435_contracts_post_vector')
      .select('*')
      .limit(1);

    if (error) throw error;
    
    if (data.length > 0) {
      console.log('Table columns:', Object.keys(data[0]));
      console.log('Sample embedding length:', data[0].embedding.length);
    } else {
      console.log('Table exists but is empty');
    }
  } catch (err) {
    console.error('Error checking table:', err.message);
  }
}

checkTable();
