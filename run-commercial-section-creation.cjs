const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

async function runSQL() {
  try {
    console.log('Reading SQL file...');
    const sqlContent = fs.readFileSync('create-commercial-section-00250.sql', 'utf8');
    
    console.log('Executing SQL...');
    const { data, error } = await supabase.rpc('exec_sql', { sql_query: sqlContent });
    
    if (error) {
      console.error('SQL Error:', error);
      return;
    }
    
    console.log('SQL executed successfully!');
    if (data) {
      console.log('Result:', data);
    }
    
  } catch (err) {
    console.error('Error:', err);
  }
}

runSQL();
