import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';

const supabaseUrl = 'https://mseizswoiwyewsidknta.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcyNTM1MTA2MCwiZXhwIjoyMDQwOTI3MDYwfQ.7UmcdZK07uYAFowRg8E_dM0xfbYTF8D7RojBFMdDfe0';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function testScopeOfWorkSchema() {
  try {
    console.log('🧪 Testing Scope of Work Database Schema...\n');

    // Read the SQL file
    const sqlContent = readFileSync('./sql/create_scope_of_work_table.sql', 'utf8');
    
    console.log('📄 Executing SQL schema...');
    
    // Execute the SQL
    const { error } = await supabase.rpc('exec_sql', { sql_query: sqlContent });
    
    if (error) {
      console.error('❌ SQL Execution Error:', error);
      return false;
    }
    
    console.log('✅ SQL schema executed successfully!');
    
    // Verify table was created
    console.log('\n🔍 Verifying table structure...');
    const { data: tableInfo, error: tableError } = await supabase
      .from('information_schema.columns')
      .select('column_name, data_type, is_nullable')
      .eq('table_name', 'scope_of_work')
      .order('ordinal_position');
    
    if (tableError) {
      console.error('❌ Table verification error:', tableError);
      return false;
    }
    
    console.log('📋 Table columns:');
    tableInfo.forEach(col => {
      console.log(`  - ${col.column_name}: ${col.data_type} ${col.is_nullable === 'NO' ? '(NOT NULL)' : ''}`);
    });
    
    // Test RLS policies
    console.log('\n🛡️  Testing RLS policies...');
    const { data: policies, error: policiesError } = await supabase
      .from('pg_policies')
      .select('policyname, cmd')
      .eq('tablename', 'scope_of_work');
    
    if (policiesError) {
      console.error('❌ Policies verification error:', policiesError);
      return false;
    }
    
    console.log('📜 RLS policies created:');
    policies.forEach(policy => {
      console.log(`  - ${policy.policyname} (${policy.cmd})`);
    });
    
    // Test indexes
    console.log('\n📊 Testing indexes...');
    const { data: indexes, error: indexError } = await supabase
      .from('pg_indexes')
      .select('indexname, indexdef')
      .eq('tablename', 'scope_of_work');
    
    if (indexError) {
      console.error('❌ Index verification error:', indexError);
      return false;
    }
    
    console.log('🗂️  Indexes created:');
    indexes.forEach(index => {
      console.log(`  - ${index.indexname}`);
    });
    
    console.log('\n✅ All tests passed! The scope_of_work table is ready for use.');
    return true;
    
  } catch (error) {
    console.error('❌ Test failed:', error);
    return false;
  }
}

// Run the test
testScopeOfWorkSchema().then(success => {
  process.exit(success ? 0 : 1);
}).catch(error => {
  console.error('❌ Unexpected error:', error);
  process.exit(1);
});
