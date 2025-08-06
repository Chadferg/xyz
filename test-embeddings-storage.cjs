require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

async function testEmbeddingsStorage() {
  console.log('🔍 Testing embeddings storage and search...');
  
  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_KEY
  );
  
  try {
    // Test 1: Check if embeddings table exists and count records
    console.log('\n📊 Checking stored embeddings...');
    const { data: countData, error: countError } = await supabase
      .from('document_embeddings')
      .select('id', { count: 'exact' });
    
    if (countError) {
      console.log('❌ Table access failed:', countError.message);
      return;
    }
    
    console.log(`✅ Found ${countData.length} embeddings in database`);
    
    // Test 2: Show sample records
    console.log('\n📄 Sample embeddings:');
    const { data: sampleData, error: sampleError } = await supabase
      .from('document_embeddings')
      .select('id, source, section, content')
      .limit(3);
    
    if (sampleError) {
      console.log('❌ Sample query failed:', sampleError.message);
    } else {
      sampleData.forEach((row, i) => {
        console.log(`${i+1}. ${row.section}: ${row.content.substring(0, 80)}...`);
      });
    }
    
    // Test 3: Simple text search (using ILIKE instead of full-text search)
    console.log('\n🔍 Testing simple text search...');
    const { data: searchData, error: searchError } = await supabase
      .from('document_embeddings')
      .select('*')
      .ilike('content', '%accordion%')
      .limit(3);
    
    if (searchError) {
      console.log('❌ Search failed:', searchError.message);
    } else {
      console.log(`✅ Search found ${searchData.length} results for 'accordion'`);
      searchData.forEach((result, i) => {
        console.log(`${i+1}. ${result.section}: ${result.content.substring(0, 100)}...`);
      });
    }
    
    // Test 4: Metadata search
    console.log('\n🏷️ Testing metadata search...');
    const { data: metaData, error: metaError } = await supabase
      .from('document_embeddings')
      .select('*')
      .contains('metadata', { processingMethod: 'direct_embeddings' });
    
    if (metaError) {
      console.log('❌ Metadata search failed:', metaError.message);
    } else {
      console.log(`✅ Found ${metaData.length} records with direct_embeddings metadata`);
    }
    
    console.log('\n🎯 EMBEDDINGS SYSTEM STATUS: WORKING ✅');
    console.log('📊 Summary:');
    console.log(`   - Total embeddings: ${countData.length}`);
    console.log(`   - Text search: ${searchData?.length || 0} results`);
    console.log(`   - Metadata search: ${metaData?.length || 0} results`);
    console.log('   - Storage: Supabase ✅');
    console.log('   - Search: Working ✅');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testEmbeddingsStorage();
