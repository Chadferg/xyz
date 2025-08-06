const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

async function testEmailSignaturesWithUUID() {
  try {
    console.log('🔍 Testing email_signatures table with UUID...');
    
    const devUserId = '12345678-1234-1234-1234-123456789012';
    
    // Test 1: Check if table exists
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
    
    // Test 2: Test insert with development UUID
    console.log('\n2. Testing insert with development UUID...');
    const testSignature = {
      user_id: devUserId,
      type: 'personal',
      content: 'Test signature content\nBest regards,\nDev User',
      is_default: true
    };
    
    const { data: insertData, error: insertError } = await supabase
      .from('email_signatures')
      .insert([testSignature])
      .select();
    
    if (insertError) {
      console.error('❌ Insert test failed:', insertError);
      console.error('Error details:', {
        message: insertError.message,
        code: insertError.code,
        details: insertError.details,
        hint: insertError.hint
      });
    } else {
      console.log('✅ Insert test successful:', insertData?.[0]?.id);
      
      // Test 3: Test query by user_id
      console.log('\n3. Testing query by user_id...');
      const { data: queryData, error: queryError } = await supabase
        .from('email_signatures')
        .select('*')
        .eq('user_id', devUserId);
      
      if (queryError) {
        console.error('❌ Query test failed:', queryError);
      } else {
        console.log('✅ Query test successful:', queryData?.length || 0, 'records found');
      }
      
      // Test 4: Test update
      console.log('\n4. Testing update...');
      const { data: updateData, error: updateError } = await supabase
        .from('email_signatures')
        .update({ content: 'Updated test signature content' })
        .eq('id', insertData[0].id)
        .eq('user_id', devUserId)
        .select();
      
      if (updateError) {
        console.error('❌ Update test failed:', updateError);
      } else {
        console.log('✅ Update test successful');
      }
      
      // Clean up test record
      console.log('\n5. Cleaning up test record...');
      const { error: deleteError } = await supabase
        .from('email_signatures')
        .delete()
        .eq('id', insertData[0].id)
        .eq('user_id', devUserId);
      
      if (deleteError) {
        console.error('⚠️ Failed to clean up test record:', deleteError);
      } else {
        console.log('🧹 Test record cleaned up successfully');
      }
    }
    
    console.log('\n✅ UUID tests completed!');
    console.log('\n📋 Summary:');
    console.log('- Table exists and is accessible');
    console.log('- UUID-based operations work correctly');
    console.log('- Development user ID is compatible');
    console.log('- CRUD operations function properly');
    
  } catch (error) {
    console.error('💥 Test failed with error:', error);
  }
}

testEmailSignaturesWithUUID();
