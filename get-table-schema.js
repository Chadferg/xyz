import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function getTableSchema() {
  try {
    console.log('🔍 Getting exact schema for a_00900_doccontrol_documents...');
    
    // Get table schema using information_schema
    const { data, error } = await supabase
      .rpc('get_table_schema', { table_name: 'a_00900_doccontrol_documents' });
    
    if (error) {
      console.log('RPC failed, trying direct query...');
      
      // Alternative approach using raw SQL
      const { data: schemaData, error: schemaError } = await supabase
        .from('information_schema.columns')
        .select('column_name, data_type, is_nullable, column_default')
        .eq('table_name', 'a_00900_doccontrol_documents')
        .eq('table_schema', 'public');
      
      if (schemaError) {
        console.error('Schema query failed:', schemaError);
        
        // Last resort: try to describe the table by attempting an insert with minimal data
        console.log('Trying to understand table structure through insert attempt...');
        
        const { data: insertData, error: insertError } = await supabase
          .from('a_00900_doccontrol_documents')
          .insert({
            id: '00000000-0000-0000-0000-000000000000',
            file_name: 'test.pdf',
            file_path: 'test/path.pdf'
          })
          .select();
        
        if (insertError) {
          console.log('Insert error details:', insertError);
          console.log('This tells us about required fields and constraints');
        } else {
          console.log('Insert succeeded with minimal data:', insertData);
          // Clean up
          await supabase
            .from('a_00900_doccontrol_documents')
            .delete()
            .eq('id', '00000000-0000-0000-0000-000000000000');
        }
      } else {
        console.log('✅ Table schema:', schemaData);
      }
    } else {
      console.log('✅ Table schema from RPC:', data);
    }
    
  } catch (error) {
    console.error('Error getting table schema:', error);
  }
}

getTableSchema();
