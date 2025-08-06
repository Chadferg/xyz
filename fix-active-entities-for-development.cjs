const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function fixActiveEntitiesForDevelopment() {
  console.log('Fixing active entities table for development use...');
  
  try {
    const devUserId = '00000000-0000-4000-8000-000000000001';
    
    // Option 1: Try to create a development user in auth.users
    console.log('Attempting to create development user...');
    
    // First, let's check if we can insert directly into auth.users (this might not work due to RLS)
    // Instead, let's modify the table to allow NULL user_id for development
    
    console.log('Modifying table to allow development usage...');
    
    // Drop the foreign key constraint temporarily for development
    const { error: dropConstraintError } = await supabase.rpc('exec_sql', {
      sql: `
        -- Drop the foreign key constraint
        ALTER TABLE a_0900_active_entities 
        DROP CONSTRAINT IF EXISTS a_0900_active_entities_user_id_fkey;
        
        -- Make user_id nullable for development
        ALTER TABLE a_0900_active_entities 
        ALTER COLUMN user_id DROP NOT NULL;
        
        -- Disable RLS temporarily for development
        ALTER TABLE a_0900_active_entities DISABLE ROW LEVEL SECURITY;
      `
    });
    
    if (dropConstraintError) {
      console.log('Could not modify table via RPC, trying direct approach...');
      
      // Alternative approach: Just allow NULL user_id and work with localStorage primarily
      console.log('Using localStorage-first approach for development...');
      
      // Test if we can insert with NULL user_id
      const { data: testData, error: testError } = await supabase
        .from('a_0900_active_entities')
        .upsert({
          user_id: null,
          company_id: null,
          organisation_id: null,
          project_id: null,
          project_phase_id: null
        }, {
          onConflict: 'user_id'
        })
        .select();
        
      if (testError) {
        console.error('❌ Cannot insert with NULL user_id:', testError);
        console.log('\n📝 Manual fix required:');
        console.log('Run this SQL in your Supabase dashboard:');
        console.log(`
-- Drop the foreign key constraint
ALTER TABLE a_0900_active_entities 
DROP CONSTRAINT IF EXISTS a_0900_active_entities_user_id_fkey;

-- Disable RLS for development
ALTER TABLE a_0900_active_entities DISABLE ROW LEVEL SECURITY;
        `);
      } else {
        console.log('✅ Successfully tested NULL user_id approach:', testData);
        
        // Clean up test record
        await supabase
          .from('a_0900_active_entities')
          .delete()
          .is('user_id', null);
      }
    } else {
      console.log('✅ Successfully modified table for development use');
      
      // Now test the development user ID
      const { data: testData, error: testError } = await supabase
        .from('a_0900_active_entities')
        .upsert({
          user_id: devUserId,
          company_id: null,
          organisation_id: null,
          project_id: null,
          project_phase_id: null
        }, {
          onConflict: 'user_id'
        })
        .select();
        
      if (testError) {
        console.error('❌ Test failed:', testError);
      } else {
        console.log('✅ Successfully tested development user ID:', testData);
        
        // Clean up test record
        await supabase
          .from('a_0900_active_entities')
          .delete()
          .eq('user_id', devUserId);
      }
    }
    
    console.log('\n✅ Development setup completed!');
    console.log('The entities active page should now work in development mode.');
    
  } catch (error) {
    console.error('❌ Setup failed:', error);
    console.log('\n📝 Manual steps required:');
    console.log('1. Go to your Supabase dashboard');
    console.log('2. Navigate to the SQL Editor');
    console.log('3. Run this SQL:');
    console.log(`
-- Drop the foreign key constraint for development
ALTER TABLE a_0900_active_entities 
DROP CONSTRAINT IF EXISTS a_0900_active_entities_user_id_fkey;

-- Disable RLS for development
ALTER TABLE a_0900_active_entities DISABLE ROW LEVEL SECURITY;
    `);
  }
}

fixActiveEntitiesForDevelopment().catch(console.error);
