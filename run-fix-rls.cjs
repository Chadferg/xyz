const fs = require('fs');
const path = require('path');

async function fixRLSPolicies() {
  console.log('🔧 Fixing RLS policies for email_signatures table...');
  
  try {
    // Read the SQL file
    const sqlPath = path.join(__dirname, 'fix-email-signatures-rls.sql');
    const sqlContent = fs.readFileSync(sqlPath, 'utf8');
    
    console.log('📋 SQL to execute:');
    console.log('=====================================');
    console.log(sqlContent);
    console.log('=====================================');
    
    console.log('\n⚠️ Manual action required:');
    console.log('Please run the above SQL in your Supabase SQL Editor to fix RLS policies.');
    console.log('\nThis will:');
    console.log('1. Drop restrictive RLS policies');
    console.log('2. Create permissive policies for development');
    console.log('3. Test that inserts work');
    console.log('4. Clean up test data');
    
    console.log('\nAfter running the SQL, test with: node test-email-signatures-uuid.cjs');
    
  } catch (error) {
    console.error('❌ Error reading SQL file:', error);
  }
}

fixRLSPolicies();
