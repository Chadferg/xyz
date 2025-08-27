import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

console.log('Testing Supabase connection...');
console.log('URL:', supabaseUrl);
console.log('Key present:', !!supabaseKey);

const supabase = createClient(supabaseUrl, supabaseKey);

// Test connection
async function testConnection() {
  try {
    console.log('Testing connection to sectors table...');
    const { data, error } = await supabase
      .from('sectors')
      .select('sector_id')
      .limit(1);

    if (error) {
      console.error('Connection failed:', error);
    } else {
      console.log('Connection successful! Found data:', data);
    }
  } catch (err) {
    console.error('Test failed:', err);
  }
}

testConnection();
