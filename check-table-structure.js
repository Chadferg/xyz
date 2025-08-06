import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function checkTableStructure() {
  try {
    console.log('Checking table structure for a_00900_doccontrol_documents...');
    
    // First, let's try to get any existing data
    const { data, error } = await supabase
      .from('a_00900_doccontrol_documents')
      .select('*')
      .limit(1);

    if (data && data.length > 0) {
      console.log('Available columns in a_00900_doccontrol_documents:');
      console.log(Object.keys(data[0]));
      return;
    }

    console.log('Table appears empty or doesn\'t exist. Let\'s try different column names...');
    
    // Try common column names one by one
    const commonColumns = ['id', 'name', 'document_name', 'filename', 'file_name', 'created_at', 'updated_at'];
    
    for (const column of commonColumns) {
      try {
        const { data: testData, error: testError } = await supabase
          .from('a_00900_doccontrol_documents')
          .select(column)
          .limit(1);
        
        if (!testError) {
          console.log(`✅ Column '${column}' exists`);
        } else {
          console.log(`❌ Column '${column}' does not exist: ${testError.message}`);
        }
      } catch (e) {
        console.log(`❌ Column '${column}' test failed: ${e.message}`);
      }
    }

    // Try to insert with just an ID (proper UUID format)
    console.log('\nTrying minimal insert with proper UUID...');
    const testUuid = '123e4567-e89b-12d3-a456-426614174000';
    const { data: insertData, error: insertError } = await supabase
      .from('a_00900_doccontrol_documents')
      .insert({ 
        id: testUuid,
        file_name: 'test.pdf'
      })
      .select();

    if (insertError) {
      console.log('Minimal insert error:', insertError);
    } else {
      console.log('✅ Minimal insert successful! Available columns:');
      console.log(Object.keys(insertData[0]));
      
      // Clean up
      await supabase
        .from('a_00900_doccontrol_documents')
        .delete()
        .eq('id', testUuid);
    }

    // Test other common columns
    console.log('\nTesting other common document columns...');
    const documentColumns = [
      'store_id', 'storage_type', 'storage_path', 'storage_url', 
      'is_embedded', 'flowise_document_id', 'mime_type', 'file_extension'
    ];
    
    for (const column of documentColumns) {
      try {
        const { data: testData, error: testError } = await supabase
          .from('a_00900_doccontrol_documents')
          .select(column)
          .limit(1);
        
        if (!testError) {
          console.log(`✅ Column '${column}' exists`);
        } else {
          console.log(`❌ Column '${column}' does not exist`);
        }
      } catch (e) {
        console.log(`❌ Column '${column}' test failed`);
      }
    }

  } catch (error) {
    console.error('Error:', error);
  }
}

checkTableStructure();
