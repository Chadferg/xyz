import { createClient } from '@supabase/supabase-js';
import { v4 as uuidv4 } from 'uuid';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function testMinimalInsert() {
  console.log('🧪 Testing minimal insert to understand required fields...');
  
  try {
    // Try with just the basic required fields
    const testId = uuidv4();
    const { data, error } = await supabase
      .from('a_00900_doccontrol_documents')
      .insert({
        id: testId,
        file_name: 'test.pdf',
        file_path: 'test/path.pdf',
        discipline: '00435'
      })
      .select();
    
    if (error) {
      console.log('❌ Insert failed:', error);
      console.log('Details:', error.details);
      
      // Try with more fields based on the error details
      console.log('\n🔄 Trying with additional fields...');
      
      const testId2 = uuidv4();
      const { data: data2, error: error2 } = await supabase
        .from('a_00900_doccontrol_documents')
        .insert({
          id: testId2,
          file_name: 'test.pdf',
          file_path: 'test/path.pdf',
          discipline: '00435',
          file_extension: 'pdf',
          storage_url: 'https://example.com/test.pdf',
          title: 'Test Document',
          description: 'Test Description',
          mime_type: 'application/pdf',
          file_size: 1024,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select();
      
      if (error2) {
        console.log('❌ Second insert also failed:', error2);
        console.log('Details:', error2.details);
      } else {
        console.log('✅ Second insert succeeded:', data2);
        
        // Clean up
        await supabase
          .from('a_00900_doccontrol_documents')
          .delete()
          .eq('id', testId2);
        
        console.log('✅ Test record cleaned up');
      }
    } else {
      console.log('✅ Insert succeeded:', data);
      
      // Clean up
      await supabase
        .from('a_00900_doccontrol_documents')
        .delete()
        .eq('id', testId);
      
      console.log('✅ Test record cleaned up');
    }
    
  } catch (error) {
    console.error('💥 Test failed:', error);
  }
}

testMinimalInsert();
