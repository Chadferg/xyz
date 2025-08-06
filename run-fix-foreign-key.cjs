const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

async function fixForeignKeyConstraint() {
  try {
    console.log('🔧 Fixing foreign key constraint for email_signatures table...');
    
    // Since we can't use exec_sql, we'll try to drop the constraint directly
    console.log('\n1. Attempting to drop foreign key constraint...');
    
    // Try to drop the constraint using a direct query
    // Note: This might not work with Supabase's REST API, but let's try
    try {
      // First, let's check if we can query the constraint
      const { data: constraints, error: constraintError } = await supabase
        .rpc('exec_sql', {
          sql_query: `
            SELECT constraint_name 
            FROM information_schema.table_constraints 
            WHERE table_name = 'email_signatures' 
            AND constraint_type = 'FOREIGN KEY'
          `
        });
      
      if (constraintError && constraintError.code === 'PGRST202') {
        console.log('⚠️ Cannot execute SQL directly via Supabase REST API');
        console.log('📋 Manual action required:');
        console.log('');
        console.log('Please run this SQL in your Supabase SQL Editor:');
        console.log('');
        
        const sqlContent = fs.readFileSync('fix-email-signatures-foreign-key.sql', 'utf8');
        console.log(sqlContent);
        console.log('');
        console.log('After running the SQL, test again with: node test-email-signatures-uuid.cjs');
        
      } else if (constraintError) {
        throw constraintError;
      } else {
        console.log('✅ Constraint query successful:', constraints);
      }
      
    } catch (err) {
      console.log('⚠️ Direct SQL execution not available');
      console.log('📋 Manual action required - run the SQL in Supabase dashboard');
    }
    
    // Test if the constraint is still there by trying an insert
    console.log('\n2. Testing if constraint is still active...');
    const testUserId = '12345678-1234-1234-1234-123456789012';
    
    const { data: testData, error: testError } = await supabase
      .from('email_signatures')
      .insert([{
        user_id: testUserId,
        type: 'test',
        content: 'Test content',
        is_default: false
      }])
      .select();
    
    if (testError) {
      if (testError.code === '23503') {
        console.log('❌ Foreign key constraint is still active');
        console.log('📋 You need to manually run the SQL fix in Supabase dashboard');
      } else {
        console.log('❌ Different error occurred:', testError);
      }
    } else {
      console.log('✅ Insert successful! Foreign key constraint has been removed');
      console.log('🧹 Cleaning up test record...');
      
      // Clean up the test record
      await supabase
        .from('email_signatures')
        .delete()
        .eq('id', testData[0].id);
      
      console.log('✅ Test record cleaned up');
    }
    
  } catch (error) {
    console.error('💥 Script failed:', error);
  }
}

fixForeignKeyConstraint();
