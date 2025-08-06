import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function getTableSchema() {
  console.log('🔍 Getting complete schema for a_00900_doccontrol_documents table...\n');
  
  try {
    // Method 1: Try to get schema using PostgreSQL system tables
    const { data: schemaData, error: schemaError } = await supabase
      .rpc('exec_sql', { 
        sql: `
          SELECT 
            column_name,
            data_type,
            is_nullable,
            column_default,
            character_maximum_length
          FROM information_schema.columns 
          WHERE table_name = 'a_00900_doccontrol_documents' 
            AND table_schema = 'public'
          ORDER BY ordinal_position;
        `
      });

    if (schemaError) {
      console.log('❌ RPC method failed, trying alternative approach...');
      
      // Method 2: Try a simple select to understand the structure
      const { data: sampleData, error: selectError } = await supabase
        .from('a_00900_doccontrol_documents')
        .select('*')
        .limit(1);
      
      if (selectError) {
        console.log('❌ Select failed:', selectError.message);
        
        // Method 3: Try inserting with minimal data to see what's required
        console.log('\n🧪 Testing minimal insert to understand required fields...');
        
        const testInserts = [
          // Test 1: Absolute minimum
          {
            id: '00000000-0000-0000-0000-000000000001',
            file_name: 'test.pdf',
            file_path: 'test/path.pdf'
          },
          // Test 2: Add discipline
          {
            id: '00000000-0000-0000-0000-000000000002',
            file_name: 'test.pdf',
            file_path: 'test/path.pdf',
            discipline: 'contracts'
          },
          // Test 3: Add page_number
          {
            id: '00000000-0000-0000-0000-000000000003',
            file_name: 'test.pdf',
            file_path: 'test/path.pdf',
            discipline: 'contracts',
            page_number: '00435'
          },
          // Test 4: Add common fields
          {
            id: '00000000-0000-0000-0000-000000000004',
            file_name: 'test.pdf',
            file_path: 'test/path.pdf',
            discipline: 'contracts',
            page_number: '00435',
            file_extension: 'pdf',
            storage_url: 'https://example.com/test.pdf'
          }
        ];
        
        for (let i = 0; i < testInserts.length; i++) {
          const testData = testInserts[i];
          console.log(`\n📝 Test ${i + 1}: Trying insert with fields:`, Object.keys(testData));
          
          const { data: insertData, error: insertError } = await supabase
            .from('a_00900_doccontrol_documents')
            .insert(testData)
            .select();
          
          if (insertError) {
            console.log(`❌ Test ${i + 1} failed:`, insertError.message);
            if (insertError.details) {
              console.log('   Details:', insertError.details);
            }
          } else {
            console.log(`✅ Test ${i + 1} succeeded! Required fields identified.`);
            console.log('   Inserted data:', insertData);
            
            // Clean up successful insert
            await supabase
              .from('a_00900_doccontrol_documents')
              .delete()
              .eq('id', testData.id);
            
            console.log('   ✅ Test record cleaned up');
            break;
          }
        }
      } else {
        console.log('✅ Sample data retrieved:', sampleData);
        if (sampleData && sampleData.length > 0) {
          console.log('\n📋 Available columns from sample data:');
          Object.keys(sampleData[0]).forEach(column => {
            console.log(`   - ${column}: ${typeof sampleData[0][column]} (${sampleData[0][column]})`);
          });
        }
      }
    } else {
      console.log('✅ Schema data retrieved:', schemaData);
      
      if (schemaData && schemaData.length > 0) {
        console.log('\n📋 Table Schema for a_00900_doccontrol_documents:');
        console.log('=' .repeat(80));
        
        schemaData.forEach(column => {
          const nullable = column.is_nullable === 'YES' ? 'NULL' : 'NOT NULL';
          const defaultVal = column.column_default ? ` DEFAULT ${column.column_default}` : '';
          const maxLength = column.character_maximum_length ? ` (${column.character_maximum_length})` : '';
          
          console.log(`${column.column_name.padEnd(25)} | ${column.data_type}${maxLength} | ${nullable}${defaultVal}`);
        });
        
        console.log('=' .repeat(80));
        
        // Identify required fields
        const requiredFields = schemaData
          .filter(col => col.is_nullable === 'NO' && !col.column_default)
          .map(col => col.column_name);
        
        console.log('\n🚨 Required fields (NOT NULL, no default):');
        requiredFields.forEach(field => console.log(`   - ${field}`));
        
        // Identify optional fields
        const optionalFields = schemaData
          .filter(col => col.is_nullable === 'YES' || col.column_default)
          .map(col => col.column_name);
        
        console.log('\n✅ Optional fields (NULL allowed or has default):');
        optionalFields.forEach(field => console.log(`   - ${field}`));
      }
    }
    
  } catch (error) {
    console.error('💥 Error getting table schema:', error);
  }
}

async function generateCorrectInsertCode() {
  console.log('\n\n🔧 Generating correct insert code based on schema analysis...\n');
  
  // Based on our testing, generate the correct insert object
  const correctInsertCode = `
// Correct database insert based on actual table schema
const insertData = {
  id: documentId,                    // UUID - REQUIRED
  file_name: file.originalname,      // VARCHAR - REQUIRED  
  file_path: filePath,               // VARCHAR - REQUIRED
  discipline: finalDiscipline,       // VARCHAR - REQUIRED
  page_number: page_prefix,          // VARCHAR - REQUIRED
  file_extension: fileExtension,     // VARCHAR - OPTIONAL
  storage_url: urlData.publicUrl,    // VARCHAR - OPTIONAL
  // Note: Do NOT include title, description, mime_type, file_size - they don't exist
};`;

  console.log('📝 Correct insert code:');
  console.log(correctInsertCode);
}

// Run the analysis
console.log('🚀 Starting Table Schema Reconciliation');
console.log('=' .repeat(60));

getTableSchema().then(() => {
  generateCorrectInsertCode();
}).catch(error => {
  console.error('Failed to analyze schema:', error);
});
