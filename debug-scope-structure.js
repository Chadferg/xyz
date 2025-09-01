import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

// Create Supabase client
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

async function debugScopeStructure() {
  console.log('=== Scope of Work Table Structure ===\n');

  try {
    // Get table structure info
    console.log('1. Getting scope_of_work table structure...');
    
    // Try to get column information
    const { data, error } = await supabase
      .from('scope_of_work')
      .select('*')
      .limit(1);

    if (error && error.code !== 'PGRST116') { // PGRST116 is "Requested range not satisfiable" - means table exists but is empty
      console.log('   Error details:', error);
      if (error.hint) console.log('   Hint:', error.hint);
      if (error.details) console.log('   Details:', error.details);
    } else {
      console.log('   ✅ Table exists and is accessible');
      console.log('   Error code:', error?.code || 'None (table has data or is empty)');
    }

    // Try to get table info from information_schema
    console.log('\n2. Checking table columns via information_schema...');
    const { data: columns, error: columnsError } = await supabase
      .from('information_schema.columns')
      .select('column_name, data_type, is_nullable')
      .eq('table_name', 'scope_of_work')
      .order('ordinal_position');

    if (columnsError) {
      console.log('   ❌ Error fetching column info:', columnsError.message);
    } else {
      console.log('   ✅ Column information retrieved');
      console.log('   Columns:');
      columns.forEach(col => {
        console.log(`     - ${col.column_name} (${col.data_type}) ${col.is_nullable === 'YES' ? '(nullable)' : '(not null)'}`);
      });
    }

    // Check if we can insert a test record
    console.log('\n3. Testing insert capability...');
    const testRecord = {
      project_id: '550e8400-e29b-41d4-a716-446655440001',
      title: 'Test Scope of Work',
      description: 'This is a test scope of work entry',
      status: 'draft',
      created_by: 'e71d98f5-2200-48ec-9862-3857b277b6a2'
    };

    const { data: insertData, error: insertError } = await supabase
      .from('scope_of_work')
      .insert([testRecord])
      .select();

    if (insertError) {
      console.log('   ❌ Insert failed:', insertError.message);
      if (insertError.details) console.log('   Details:', insertError.details);
      if (insertError.hint) console.log('   Hint:', insertError.hint);
    } else {
      console.log('    Insert successful');
      console.log('   Inserted record ID:', insertData?.[0]?.id || 'unknown');
      
      // Clean up - delete the test record
      if (insertData?.[0]?.id) {
        await supabase.from('scope_of_work').delete().eq('id', insertData[0].id);
        console.log('   🗑️  Cleaned up test record');
      }
    }

  } catch (error) {
    console.error('Fatal error:', error.message);
    console.error('Stack:', error.stack);
  }

  console.log('\n=== Structure Debug Complete ===');
}

debugScopeStructure();
