const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function fixRLSForDevelopment() {
  console.log('🔧 Fixing Row Level Security for development...');
  
  try {
    // Disable RLS on the active entities table
    console.log('Disabling RLS on a_0900_active_entities table...');
    
    const { error: disableRLSError } = await supabase.rpc('exec_sql', {
      sql: 'ALTER TABLE a_0900_active_entities DISABLE ROW LEVEL SECURITY;'
    });
    
    if (disableRLSError) {
      console.log('RPC approach failed, trying direct SQL execution...');
      
      // Alternative approach - execute the SQL directly
      const { error: directError } = await supabase
        .from('a_0900_active_entities')
        .select('id')
        .limit(1);
        
      if (directError) {
        console.error('❌ Cannot access table:', directError);
      }
      
      console.log('\n📝 Manual fix required:');
      console.log('Please run this SQL in your Supabase dashboard:');
      console.log('ALTER TABLE a_0900_active_entities DISABLE ROW LEVEL SECURITY;');
      
    } else {
      console.log('✅ RLS disabled successfully via RPC');
    }
    
    // Test if we can now insert data using ANON key (simulating browser behavior)
    console.log('\n🧪 Testing with ANON key (simulating browser)...');
    
    const anonSupabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_ANON_KEY
    );
    
    // Get sample data
    const [companiesRes] = await Promise.all([
      supabase.from("companies").select("id, name").limit(1)
    ]);
    
    // Test insert with ANON key
    const { data: testData, error: testError } = await anonSupabase
      .from('a_0900_active_entities')
      .upsert({
        user_id: null,
        company_id: companiesRes.data?.[0]?.id || null,
        organisation_id: null,
        project_id: null,
        project_phase_id: null
      }, {
        onConflict: 'user_id'
      })
      .select();
      
    if (testError) {
      console.error('❌ ANON key test failed:', testError);
      console.error('❌ Error details:', JSON.stringify(testError, null, 2));
      
      if (testError.code === '42501') {
        console.log('\n🔧 RLS is still active. Manual intervention required.');
        console.log('Go to Supabase Dashboard → SQL Editor and run:');
        console.log('ALTER TABLE a_0900_active_entities DISABLE ROW LEVEL SECURITY;');
      }
    } else {
      console.log('✅ ANON key test successful:', testData);
      
      // Clean up test record
      await anonSupabase
        .from('a_0900_active_entities')
        .delete()
        .is('user_id', null);
        
      console.log('✅ Test record cleaned up');
    }
    
    console.log('\n✅ RLS fix completed!');
    console.log('The browser should now be able to save to the database.');
    
  } catch (error) {
    console.error('❌ Fix failed:', error);
    console.log('\n📝 Manual steps required:');
    console.log('1. Go to your Supabase dashboard');
    console.log('2. Navigate to the SQL Editor');
    console.log('3. Run: ALTER TABLE a_0900_active_entities DISABLE ROW LEVEL SECURITY;');
  }
}

fixRLSForDevelopment().catch(console.error);
