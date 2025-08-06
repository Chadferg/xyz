const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

async function createEmailSignaturesTable() {
  try {
    console.log('🚀 Creating email_signatures table...');
    
    // Read the SQL file
    const sqlContent = fs.readFileSync('create-email-signatures-table-simple.sql', 'utf8');
    
    // Split into individual statements
    const statements = sqlContent
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
    
    console.log(`📝 Found ${statements.length} SQL statements to execute`);
    
    // Execute each statement
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      console.log(`\n${i + 1}. Executing: ${statement.substring(0, 50)}...`);
      
      try {
        const { data, error } = await supabase.rpc('exec_sql', {
          sql_query: statement
        });
        
        if (error) {
          // If exec_sql doesn't exist, try direct query for simple statements
          if (error.code === 'PGRST202') {
            console.log('   ⚠️ exec_sql not available, trying direct execution...');
            
            // For CREATE TABLE, we can try using the from() method with a dummy query
            if (statement.includes('CREATE TABLE')) {
              console.log('   ⚠️ Cannot execute CREATE TABLE directly, skipping...');
              continue;
            }
          } else {
            throw error;
          }
        } else {
          console.log('   ✅ Success');
        }
      } catch (err) {
        console.error(`   ❌ Error executing statement: ${err.message}`);
        if (err.code) {
          console.error(`   Code: ${err.code}`);
        }
        // Continue with next statement
      }
    }
    
    // Test if table exists by trying to query it
    console.log('\n🔍 Testing table creation...');
    const { data: testData, error: testError } = await supabase
      .from('email_signatures')
      .select('*')
      .limit(1);
    
    if (testError) {
      console.error('❌ Table test failed:', testError.message);
      console.log('\n💡 The table might not exist. You may need to create it manually in the Supabase dashboard.');
      console.log('📋 SQL to run manually:');
      console.log(sqlContent);
    } else {
      console.log('✅ Table exists and is accessible!');
      console.log(`📊 Current records: ${testData?.length || 0}`);
    }
    
  } catch (error) {
    console.error('💥 Script failed:', error);
  }
}

createEmailSignaturesTable();
