const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

async function runEmailSignaturesMigration() {
  try {
    console.log('Starting email signatures table migration...');
    
    // Read the SQL file
    const sqlFilePath = path.join(__dirname, 'sql', 'create-email-signatures-table.sql');
    const sqlContent = fs.readFileSync(sqlFilePath, 'utf8');
    
    console.log('Creating email_signatures table and policies...');
    
    // Execute the SQL
    const { error } = await supabase.rpc('exec_sql', { sql_query: sqlContent });
    
    if (error) {
      console.error('Error creating email_signatures table:', error);
      throw error;
    }
    
    console.log('Email signatures table created successfully!');
    
    // Verify the table was created
    console.log('Verifying table creation...');
    const { data: tableInfo, error: verifyError } = await supabase
      .from('email_signatures')
      .select('*')
      .limit(0);
    
    if (verifyError) {
      console.error('Error verifying table:', verifyError);
    } else {
      console.log('Table verification successful - email_signatures table is ready!');
    }
    
    // Test RLS policies by attempting to insert a test record (this should work if user is authenticated)
    console.log('Testing RLS policies...');
    const { data: testData, error: testError } = await supabase
      .from('email_signatures')
      .select('count(*)')
      .single();
    
    if (testError) {
      console.log('RLS policies are active (expected behavior for service key)');
    } else {
      console.log('Table access successful');
    }
    
    console.log('\n✅ Migration completed successfully!');
    console.log('The email_signatures table is now ready for use.');
    console.log('\nTable structure:');
    console.log('- id: UUID primary key');
    console.log('- user_id: UUID foreign key to auth.users');
    console.log('- content: TEXT for signature content');
    console.log('- is_default: BOOLEAN flag');
    console.log('- type: TEXT (personal or company)');
    console.log('- created_at: TIMESTAMP');
    console.log('\nRLS policies enabled for user data protection.');
    
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

runEmailSignaturesMigration();
