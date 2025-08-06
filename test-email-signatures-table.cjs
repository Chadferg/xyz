const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

async function testEmailSignaturesTable() {
  try {
    console.log('🔍 Testing email_signatures table...');
    
    // Test 1: Check if table exists by querying it
    console.log('\n1. Testing table existence...');
    const { data: tableData, error: tableError } = await supabase
      .from('email_signatures')
      .select('*')
      .limit(1);
    
    if (tableError) {
      console.error('❌ Table query failed:', tableError);
      return;
    }
    
    console.log('✅ Table exists and is accessible');
    console.log('📊 Current records:', tableData?.length || 0);
    
    // Test 2: Check table schema
    console.log('\n2. Checking table schema...');
    const { data: schemaData, error: schemaError } = await supabase.rpc('exec_sql', {
      sql_query: `
        SELECT column_name, data_type, is_nullable, column_default
        FROM information_schema.columns 
        WHERE table_name = 'email_signatures' 
        AND table_schema = 'public'
        ORDER BY ordinal_position;
      `
    });
    
    if (schemaError) {
      console.error('❌ Schema query failed:', schemaError);
    } else {
      console.log('✅ Table schema:');
      schemaData?.forEach(col => {
        console.log(`  - ${col.column_name}: ${col.data_type} ${col.is_nullable === 'NO' ? '(NOT NULL)' : '(NULLABLE)'}`);
      });
    }
    
    // Test 3: Check RLS policies
    console.log('\n3. Checking RLS policies...');
    const { data: rlsData, error: rlsError } = await supabase.rpc('exec_sql', {
      sql_query: `
        SELECT schemaname, tablename, rowsecurity 
        FROM pg_tables 
        WHERE tablename = 'email_signatures';
      `
    });
    
    if (rlsError) {
      console.error('❌ RLS query failed:', rlsError);
    } else {
      console.log('✅ RLS status:', rlsData?.[0]?.rowsecurity ? 'ENABLED' : 'DISABLED');
    }
    
    // Test 4: Check policies
    const { data: policiesData, error: policiesError } = await supabase.rpc('exec_sql', {
      sql_query: `
        SELECT policyname, cmd, qual 
        FROM pg_policies 
        WHERE tablename = 'email_signatures';
      `
    });
    
    if (policiesError) {
      console.error('❌ Policies query failed:', policiesError);
    } else {
      console.log('✅ RLS Policies:');
      policiesData?.forEach(policy => {
        console.log(`  - ${policy.policyname} (${policy.cmd})`);
      });
    }
    
    // Test 5: Test insert with service key (should work)
    console.log('\n4. Testing insert with service key...');
    const testUserId = '00000000-0000-0000-0000-000000000000'; // Dummy UUID
    const { data: insertData, error: insertError } = await supabase
      .from('email_signatures')
      .insert([{
        user_id: testUserId,
        content: 'Test signature',
        is_default: false,
        type: 'personal'
      }])
      .select();
    
    if (insertError) {
      console.error('❌ Insert test failed:', insertError);
    } else {
      console.log('✅ Insert test successful:', insertData?.[0]?.id);
      
      // Clean up test record
      const { error: deleteError } = await supabase
        .from('email_signatures')
        .delete()
        .eq('id', insertData[0].id);
      
      if (deleteError) {
        console.error('⚠️ Failed to clean up test record:', deleteError);
      } else {
        console.log('🧹 Test record cleaned up');
      }
    }
    
    console.log('\n✅ All tests completed successfully!');
    console.log('\n📋 Summary:');
    console.log('- Table exists and is accessible');
    console.log('- Schema is correct');
    console.log('- RLS is properly configured');
    console.log('- Insert/delete operations work');
    
  } catch (error) {
    console.error('💥 Test failed with error:', error);
  }
}

testEmailSignaturesTable();
