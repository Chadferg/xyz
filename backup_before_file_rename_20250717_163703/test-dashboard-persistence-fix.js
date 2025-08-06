import fetch from 'node-fetch';
import FormData from 'form-data';
import dotenv from 'dotenv';

dotenv.config();

const FLOWISE_URL = process.env.FLOWISE_URL || 'https://flowise-l8hx.onrender.com';
const FLOWISE_API_KEY = process.env.FLOWISE_API_KEY;

async function testDashboardPersistenceFix() {
  console.log('🧪 TESTING DASHBOARD PERSISTENCE FIX');
  console.log('=' .repeat(60));
  
  const storeId = '977a0660-2843-4ea0-bcd0-37e3194ceb1f';
  
  try {
    // Step 1: Test multiple document uploads with unique docIds
    console.log('\n📤 Step 1: Testing Multiple Document Uploads...');
    
    const testDocuments = [
      {
        name: 'contract-specification-v1.pdf',
        content: createTestPDF('CONTRACT SPECIFICATION V1', 'This is version 1 of the contract specification document with detailed requirements and terms.')
      },
      {
        name: 'engineering-requirements-v2.pdf', 
        content: createTestPDF('ENGINEERING REQUIREMENTS V2', 'This document outlines the engineering requirements for the project including technical specifications and performance criteria.')
      },
      {
        name: 'safety-protocols-v3.pdf',
        content: createTestPDF('SAFETY PROTOCOLS V3', 'Safety protocols and procedures for project implementation including emergency response and risk mitigation strategies.')
      }
    ];
    
    const uploadResults = [];
    
    for (let i = 0; i < testDocuments.length; i++) {
      const doc = testDocuments[i];
      console.log(`\n📄 Uploading document ${i + 1}: ${doc.name}`);
      
      const formData = new FormData();
      formData.append('files', doc.content, {
        filename: doc.name,
        contentType: 'application/pdf'
      });
      
      // Let the system generate unique docId (no docId parameter)
      formData.append('splitter', JSON.stringify({ config: { chunkSize: 1000 } }));
      formData.append('metadata', JSON.stringify({ 
        test: 'dashboard-persistence-fix',
        document_version: `v${i + 1}`,
        upload_batch: 'test-batch-001'
      }));
      formData.append('replaceExisting', 'true');
      formData.append('createNewDocStore', 'false');
      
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
        uploadResults.push({
          document: doc.name,
          success: true,
          numAdded: result.numAdded,
          docId: result.docId,
          hasContent: result.addedDocs && result.addedDocs.length > 0
        });
        
        console.log(`  ✅ Upload successful: ${result.numAdded} chunks added`);
        if (result.docId) {
          console.log(`  📋 Document ID: ${result.docId}`);
        }
      } else {
        const errorText = await uploadResponse.text();
        uploadResults.push({
          document: doc.name,
          success: false,
          error: errorText
        });
        console.log(`  ❌ Upload failed: ${errorText.substring(0, 100)}...`);
      }
      
      // Wait between uploads to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
    
    // Step 2: Check store statistics after uploads
    console.log('\n📊 Step 2: Checking Store Statistics...');
    
    const storesResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/store`, {
      headers: { 'Authorization': `Bearer ${FLOWISE_API_KEY}` }
    });
    
    if (storesResponse.ok) {
      const stores = await storesResponse.json();
      const targetStore = stores.find(s => s.id === storeId);
      
      if (targetStore) {
        console.log('🏪 Store Statistics:');
        console.log(`  Total Chunks: ${targetStore.totalChunks || 0}`);
        console.log(`  Total Characters: ${targetStore.totalChars || 0}`);
        console.log(`  Loaders Count: ${targetStore.loaders?.length || 0}`);
        console.log(`  Status: ${targetStore.status}`);
        
        if (targetStore.loaders && targetStore.loaders.length > 0) {
          console.log('\n🔧 Individual Loaders:');
          targetStore.loaders.forEach((loader, index) => {
            console.log(`  Loader ${index + 1}: ${loader.id} (${loader.name || 'unnamed'})`);
          });
        }
      }
    }
    
    // Step 3: Test individual loader chunk counts
    console.log('\n📄 Step 3: Checking Individual Loader Chunk Counts...');
    
    // Get the latest loaders from the store
    if (storesResponse.ok) {
      const stores = await storesResponse.json();
      const targetStore = stores.find(s => s.id === storeId);
      
      if (targetStore && targetStore.loaders) {
        // Check the most recent loaders (should be our new uploads)
        const recentLoaders = targetStore.loaders.slice(-3); // Last 3 loaders
        
        for (const loader of recentLoaders) {
          console.log(`\n🔍 Checking loader: ${loader.id}`);
          
          const chunksResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/chunks/${storeId}/${loader.id}/1`, {
            headers: { 'Authorization': `Bearer ${FLOWISE_API_KEY}` }
          });
          
          if (chunksResponse.ok) {
            const chunksData = await chunksResponse.json();
            console.log(`  📊 Chunks: ${chunksData.totalChunks || chunksData.chunks?.length || 0}`);
            console.log(`  📝 Characters: ${chunksData.totalChars || 0}`);
            console.log(`  📁 Files: ${chunksData.file?.files?.length || 0}`);
            console.log(`  🔄 Status: ${chunksData.file?.status}`);
            
            if (chunksData.file?.files && chunksData.file.files.length > 0) {
              const fileName = chunksData.file.files[0].name;
              console.log(`  📄 File: ${fileName}`);
            }
            
            if (chunksData.chunks && chunksData.chunks.length > 0) {
              console.log(`  ✅ Has content: ${chunksData.chunks[0].pageContent?.substring(0, 50)}...`);
            }
          } else {
            console.log(`  ❌ Failed to get chunks: ${chunksResponse.status}`);
          }
        }
      }
    }
    
    // Step 4: Test vector search across all documents
    console.log('\n🔍 Step 4: Testing Vector Search Across All Documents...');
    
    const searchQueries = [
      'contract specification requirements',
      'engineering technical criteria', 
      'safety protocols emergency response'
    ];
    
    for (const query of searchQueries) {
      const searchResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/vectorstore/query`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${FLOWISE_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          storeId: storeId,
          query: query
        })
      });
      
      if (searchResponse.ok) {
        const searchData = await searchResponse.json();
        console.log(`\n🔍 "${query}": ${searchData.docs?.length || 0} results (${searchData.timeTaken}ms)`);
        
        if (searchData.docs && searchData.docs.length > 0) {
          const topResult = searchData.docs[0];
          console.log(`  📄 Top result: ${topResult.pageContent?.substring(0, 80)}...`);
          if (topResult.metadata) {
            console.log(`  📋 Metadata: ${JSON.stringify(topResult.metadata).substring(0, 100)}...`);
          }
        }
      }
    }
    
    // Step 5: Summary
    console.log('\n📋 Step 5: Test Summary...');
    
    const successfulUploads = uploadResults.filter(r => r.success);
    const failedUploads = uploadResults.filter(r => !r.success);
    
    console.log(`✅ Successful uploads: ${successfulUploads.length}/${uploadResults.length}`);
    console.log(`❌ Failed uploads: ${failedUploads.length}/${uploadResults.length}`);
    
    if (successfulUploads.length > 0) {
      console.log('\n📊 Upload Details:');
      successfulUploads.forEach((result, index) => {
        console.log(`  ${index + 1}. ${result.document}: ${result.numAdded} chunks`);
      });
    }
    
    if (failedUploads.length > 0) {
      console.log('\n❌ Failed Uploads:');
      failedUploads.forEach((result, index) => {
        console.log(`  ${index + 1}. ${result.document}: ${result.error?.substring(0, 100)}...`);
      });
    }
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
  }
}

function createTestPDF(title, content) {
  return Buffer.from(`%PDF-1.4
1 0 obj
<<
/Type /Catalog
/Pages 2 0 R
>>
endobj
2 0 obj
<<
/Type /Pages
/Kids [3 0 R]
/Count 1
>>
endobj
3 0 obj
<<
/Type /Page
/Parent 2 0 R
/MediaBox [0 0 612 792]
/Contents 4 0 R
/Resources <<
/Font <<
/F1 5 0 R
>>
>>
>>
endobj
4 0 obj
<<
/Length ${content.length + title.length + 200}
>>
stream
BT
/F1 14 Tf
50 750 Td
(${title}) Tj
0 -30 Td
/F1 12 Tf
(${content}) Tj
0 -20 Td
(Generated for dashboard persistence testing.) Tj
0 -20 Td
(This document contains sufficient content for proper chunking and embedding.) Tj
0 -20 Td
(Each document should appear as a separate entry in the Flowise dashboard.) Tj
ET
endstream
endobj
5 0 obj
<<
/Type /Font
/Subtype /Type1
/BaseFont /Helvetica
>>
endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000273 00000 n 
0000000${(600 + content.length + title.length).toString().padStart(3, '0')} 00000 n 
trailer
<<
/Size 6
/Root 1 0 R
>>
startxref
${700 + content.length + title.length}
%%EOF`);
}

testDashboardPersistenceFix()
  .then(() => {
    console.log('\n✅ Dashboard persistence fix test complete!');
    console.log('💡 Check the Flowise dashboard to verify separate document entries.');
  })
  .catch(console.error);
