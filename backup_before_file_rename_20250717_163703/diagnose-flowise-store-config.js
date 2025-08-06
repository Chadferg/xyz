import fetch from 'node-fetch';
import dotenv from 'dotenv';

dotenv.config();

const FLOWISE_URL = process.env.FLOWISE_URL || 'https://flowise-l8hx.onrender.com';
const FLOWISE_API_KEY = process.env.FLOWISE_API_KEY;

/**
 * Comprehensive Flowise Store Configuration Diagnosis
 * This script identifies exactly what's missing in the target store
 */
async function diagnoseFlowiseStoreConfig() {
  console.log('🔍 FLOWISE STORE CONFIGURATION DIAGNOSIS');
  console.log('=' .repeat(60));
  
  const templateStoreId = '893b5d24-a6cc-4af2-b1fe-04fa07d265cb'; // Template store
  const targetStoreId = '977a0660-2843-4ea0-bcd0-37e3194ceb1f';   // 00435-Contracts post-award
  
  try {
    // Step 1: Check if we can access Flowise API
    console.log('\n📡 Step 1: Testing Flowise API Access...');
    const storesResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/store`, {
      headers: { 'Authorization': `Bearer ${FLOWISE_API_KEY}` }
    });
    
    if (!storesResponse.ok) {
      throw new Error(`API Access Failed: ${storesResponse.status} ${storesResponse.statusText}`);
    }
    
    const stores = await storesResponse.json();
    console.log(`✅ API Access: Found ${stores.length} document stores`);
    
    // Step 2: Find our specific stores
    console.log('\n🎯 Step 2: Locating Target Stores...');
    const templateStore = stores.find(s => s.id === templateStoreId);
    const targetStore = stores.find(s => s.id === targetStoreId);
    
    console.log(`Template Store (${templateStoreId}):`, templateStore ? '✅ Found' : '❌ Not Found');
    console.log(`Target Store (${targetStoreId}):`, targetStore ? '✅ Found' : '❌ Not Found');
    
    if (templateStore) {
      console.log(`  - Name: ${templateStore.name}`);
      console.log(`  - Description: ${templateStore.description || 'N/A'}`);
    }
    
    if (targetStore) {
      console.log(`  - Name: ${targetStore.name}`);
      console.log(`  - Description: ${targetStore.description || 'N/A'}`);
    }
    
    // Step 3: Check store configurations
    console.log('\n⚙️ Step 3: Analyzing Store Configurations...');
    
    if (templateStore) {
      console.log('\n📋 Template Store Configuration:');
      await analyzeStoreConfig(templateStoreId, 'Template');
    }
    
    if (targetStore) {
      console.log('\n🎯 Target Store Configuration:');
      await analyzeStoreConfig(targetStoreId, 'Target');
    }
    
    // Step 4: Test document upload to identify specific error
    console.log('\n🧪 Step 4: Testing Document Upload to Target Store...');
    await testDocumentUpload(targetStoreId);
    
    // Step 5: Provide specific recommendations
    console.log('\n💡 Step 5: Configuration Recommendations...');
    await provideRecommendations(templateStore, targetStore);
    
  } catch (error) {
    console.error('\n❌ Diagnosis Failed:', error.message);
    console.error('Stack:', error.stack);
  }
}

async function analyzeStoreConfig(storeId, storeName) {
  try {
    // Try to get store details
    const detailsResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/${storeId}`, {
      headers: { 'Authorization': `Bearer ${FLOWISE_API_KEY}` }
    });
    
    if (detailsResponse.ok) {
      const details = await detailsResponse.json();
      console.log(`  ✅ ${storeName} store details accessible`);
      console.log(`  - Vector Store: ${details.vectorStore ? '✅ Configured' : '❌ Missing'}`);
      console.log(`  - Embeddings: ${details.embeddings ? '✅ Configured' : '❌ Missing'}`);
      console.log(`  - Document Count: ${details.documentCount || 0}`);
    } else {
      console.log(`  ❌ ${storeName} store details not accessible: ${detailsResponse.status}`);
    }
    
    // Try to get loaders/chunks (this will show if document processing pipeline exists)
    const chunksResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/chunks/${storeId}`, {
      headers: { 'Authorization': `Bearer ${FLOWISE_API_KEY}` }
    });
    
    if (chunksResponse.ok) {
      console.log(`  ✅ ${storeName} document processing pipeline accessible`);
    } else {
      console.log(`  ❌ ${storeName} document processing pipeline not accessible: ${chunksResponse.status}`);
    }
    
  } catch (error) {
    console.log(`  ❌ ${storeName} store analysis failed: ${error.message}`);
  }
}

async function testDocumentUpload(storeId) {
  try {
    // Create a minimal test PDF
    const testPdfContent = Buffer.from(`%PDF-1.4
1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj
2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj  
3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]>>endobj
xref
0 4
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
trailer<</Size 4/Root 1 0 R>>
startxref
200
%%EOF`);

    const FormData = (await import('form-data')).default;
    const formData = new FormData();
    
    formData.append('files', testPdfContent, {
      filename: 'test-diagnosis.pdf',
      contentType: 'application/pdf'
    });
    
    formData.append('loader', JSON.stringify({
      name: 'pdfFile',
      config: { splitPages: true, legacy: false }
    }));
    
    formData.append('splitter', JSON.stringify({
      name: 'recursiveCharacterTextSplitter',
      config: { chunkSize: 1000, chunkOverlap: 100 }
    }));
    
    formData.append('metadata', JSON.stringify({
      test: true,
      diagnosis: 'configuration-test'
    }));
    
    const uploadResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/upsert/${storeId}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${FLOWISE_API_KEY}`,
        ...formData.getHeaders()
      },
      body: formData
    });
    
    if (uploadResponse.ok) {
      const result = await uploadResponse.json();
      console.log('  ✅ Test upload successful - store is properly configured!');
      console.log('  📄 Upload result:', result);
    } else {
      const errorText = await uploadResponse.text();
      console.log('  ❌ Test upload failed:');
      console.log(`  📄 Status: ${uploadResponse.status} ${uploadResponse.statusText}`);
      console.log(`  📄 Error: ${errorText}`);
      
      // Parse the specific error
      try {
        const errorJson = JSON.parse(errorText);
        if (errorJson.message) {
          console.log(`  🔍 Specific Issue: ${errorJson.message}`);
        }
      } catch (e) {
        // Error text is not JSON
      }
    }
    
  } catch (error) {
    console.log('  ❌ Test upload error:', error.message);
  }
}

async function provideRecommendations(templateStore, targetStore) {
  console.log('\n🎯 CONFIGURATION RECOMMENDATIONS:');
  console.log('=' .repeat(50));
  
  if (!targetStore) {
    console.log('❌ CRITICAL: Target store not found in Flowise');
    console.log('   → Verify store ID: 977a0660-2843-4ea0-bcd0-37e3194ceb1f');
    console.log('   → Check if store was deleted or renamed');
    return;
  }
  
  console.log('📋 Required Actions for 00435-Contracts post-award store:');
  console.log('');
  console.log('1. 📁 DOCUMENT LOADERS:');
  console.log('   → Add PDF File Loader with config: { splitPages: true, legacy: false }');
  console.log('   → Add DOCX File Loader');
  console.log('   → Add Text File Loader with autodetectEncoding: true');
  console.log('');
  console.log('2. ✂️ TEXT SPLITTER:');
  console.log('   → Add Recursive Character Text Splitter');
  console.log('   → Configure: chunkSize: 2000, chunkOverlap: 200');
  console.log('');
  console.log('3. 🧠 EMBEDDINGS:');
  console.log('   → Configure OpenAI Embeddings (recommended)');
  console.log('   → Or use alternative embeddings model');
  console.log('');
  console.log('4. 🗄️ VECTOR STORE:');
  console.log('   → Connect to Supabase Vector (recommended for your setup)');
  console.log('   → Or configure Pinecone/other vector database');
  console.log('');
  console.log('5. 🔗 CHATFLOW:');
  console.log('   → Create processing pipeline: Loader → Splitter → Embeddings → Vector Store');
  console.log('   → Test with sample document');
  console.log('');
  console.log('🛠️ MANUAL CONFIGURATION STEPS:');
  console.log('1. Open Flowise Dashboard: https://flowise-l8hx.onrender.com');
  console.log('2. Navigate to Document Stores');
  console.log('3. Find "00435-Contracts post-award"');
  console.log('4. Copy configuration from "00000-Document loader templates"');
  console.log('5. Test with a sample PDF upload');
  console.log('');
  console.log('🔍 VERIFICATION:');
  console.log('After configuration, run this diagnosis script again to verify setup.');
}

// Run the diagnosis
diagnoseFlowiseStoreConfig()
  .then(() => {
    console.log('\n✅ Diagnosis complete!');
  })
  .catch(console.error);
