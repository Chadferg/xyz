import { createClient } from '@supabase/supabase-js';
import { v4 as uuidv4 } from 'uuid';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function systematicSchemaTest() {
  console.log('🧪 Systematic Schema Testing for a_00900_doccontrol_documents');
  console.log('=' .repeat(70));
  
  const testCases = [
    {
      name: "Minimal fields",
      data: {
        id: uuidv4(),
        file_name: 'test.pdf',
        file_path: 'test/path.pdf'
      }
    },
    {
      name: "Add discipline",
      data: {
        id: uuidv4(),
        file_name: 'test.pdf',
        file_path: 'test/path.pdf',
        discipline: 'contracts'
      }
    },
    {
      name: "Add page_number",
      data: {
        id: uuidv4(),
        file_name: 'test.pdf',
        file_path: 'test/path.pdf',
        discipline: 'contracts',
        page_number: '00435'
      }
    },
    {
      name: "Add file_extension",
      data: {
        id: uuidv4(),
        file_name: 'test.pdf',
        file_path: 'test/path.pdf',
        discipline: 'contracts',
        page_number: '00435',
        file_extension: 'pdf'
      }
    },
    {
      name: "Add storage_url",
      data: {
        id: uuidv4(),
        file_name: 'test.pdf',
        file_path: 'test/path.pdf',
        discipline: 'contracts',
        page_number: '00435',
        file_extension: 'pdf',
        storage_url: 'https://example.com/test.pdf'
      }
    }
  ];
  
  let successfulInsert = null;
  
  for (let i = 0; i < testCases.length; i++) {
    const testCase = testCases[i];
    console.log(`\n📝 Test ${i + 1}: ${testCase.name}`);
    console.log(`   Fields: ${Object.keys(testCase.data).join(', ')}`);
    
    const { data: insertData, error: insertError } = await supabase
      .from('a_00900_doccontrol_documents')
      .insert(testCase.data)
      .select();
    
    if (insertError) {
      console.log(`❌ FAILED: ${insertError.message}`);
      if (insertError.details) {
        console.log(`   Details: ${insertError.details}`);
      }
      
      // Extract missing field info from error
      if (insertError.message.includes('null value in column')) {
        const match = insertError.message.match(/null value in column "([^"]+)"/);
        if (match) {
          console.log(`   🚨 Missing required field: ${match[1]}`);
        }
      }
      
      if (insertError.message.includes('Could not find the') && insertError.message.includes('column')) {
        const match = insertError.message.match(/Could not find the '([^']+)' column/);
        if (match) {
          console.log(`   🚫 Invalid field: ${match[1]} (does not exist in table)`);
        }
      }
    } else {
      console.log(`✅ SUCCESS!`);
      console.log(`   Inserted record:`, insertData[0]);
      successfulInsert = { testCase, data: insertData[0] };
      
      // Clean up
      await supabase
        .from('a_00900_doccontrol_documents')
        .delete()
        .eq('id', testCase.data.id);
      
      console.log(`   🧹 Test record cleaned up`);
      break;
    }
  }
  
  if (successfulInsert) {
    console.log('\n🎉 SCHEMA ANALYSIS COMPLETE!');
    console.log('=' .repeat(70));
    console.log(`✅ Successful configuration: ${successfulInsert.testCase.name}`);
    console.log('\n📋 Required fields identified:');
    Object.keys(successfulInsert.testCase.data).forEach(field => {
      console.log(`   - ${field}`);
    });
    
    console.log('\n📋 All available fields in successful insert:');
    Object.keys(successfulInsert.data).forEach(field => {
      const value = successfulInsert.data[field];
      const type = typeof value;
      console.log(`   - ${field}: ${type} = ${value}`);
    });
    
    console.log('\n🔧 CORRECT INSERT CODE:');
    console.log('=' .repeat(50));
    console.log(`const insertData = {`);
    Object.keys(successfulInsert.testCase.data).forEach(field => {
      let comment = '';
      if (field === 'id') comment = ' // UUID - REQUIRED';
      else if (field === 'file_name') comment = ' // VARCHAR - REQUIRED';
      else if (field === 'file_path') comment = ' // VARCHAR - REQUIRED';
      else if (field === 'discipline') comment = ' // VARCHAR - REQUIRED';
      else if (field === 'page_number') comment = ' // VARCHAR - REQUIRED';
      else comment = ' // OPTIONAL';
      
      let value = '';
      if (field === 'id') value = 'documentId';
      else if (field === 'file_name') value = 'file.originalname';
      else if (field === 'file_path') value = 'filePath';
      else if (field === 'discipline') value = 'finalDiscipline';
      else if (field === 'page_number') value = 'page_prefix';
      else if (field === 'file_extension') value = 'fileExtension';
      else if (field === 'storage_url') value = 'urlData.publicUrl';
      else value = `'${successfulInsert.testCase.data[field]}'`;
      
      console.log(`  ${field}: ${value},${comment}`);
    });
    console.log(`};`);
    
  } else {
    console.log('\n❌ NO SUCCESSFUL INSERT FOUND');
    console.log('All test cases failed. There may be additional required fields not tested.');
  }
}

systematicSchemaTest().catch(console.error);
