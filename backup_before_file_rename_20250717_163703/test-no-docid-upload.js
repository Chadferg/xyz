import fetch from 'node-fetch';
import FormData from 'form-data';
import dotenv from 'dotenv';

dotenv.config();

const FLOWISE_URL = process.env.FLOWISE_URL || 'https://flowise-l8hx.onrender.com';
const FLOWISE_API_KEY = process.env.FLOWISE_API_KEY;

async function testNoDocIdUpload() {
  console.log('🧪 TESTING UPLOAD WITHOUT DOCID (AUTO-GENERATION)');
  console.log('=' .repeat(60));
  
  const storeId = '977a0660-2843-4ea0-bcd0-37e3194ceb1f';
  
  try {
    // Create a substantial PDF with unique content
    console.log('\n📄 Creating Test PDF with Unique Content...');
    
    const uniqueTimestamp = Date.now();
    const testPdf = createTestPDF(
      `AUTO-GENERATED DOCUMENT ${uniqueTimestamp}`,
      `This is an auto-generated document test created at ${new Date().toISOString()}. 
      
      SECTION A: AUTOMATIC PROCESSING
      This document tests the Flowise auto-generation of document IDs when no docId parameter is provided in the upload request.
      
      SECTION B: DASHBOARD PERSISTENCE
      The goal is to verify that Flowise creates unique document loaders automatically, which should result in separate dashboard entries.
      
      SECTION C: CONTENT VALIDATION
      This document contains sufficient content for proper text extraction, chunking, and embedding generation to validate the complete workflow.
      
      SECTION D: SYSTEM INTEGRATION
      Testing the integration between our hybrid document management system and the Flowise document store with automatic ID generation.`
    );
    
    // Test Flowise API upload WITHOUT docId parameter
    console.log('\n📤 Testing Flowise Upload WITHOUT docId...');
    
    const formData = new FormData();
    formData.append('files', testPdf, {
      filename: `auto-gen-doc-${uniqueTimestamp}.pdf`,
      contentType: 'application/pdf'
    });
    
    // DO NOT provide docId - let Flowise auto-generate
    // formData.append('docId', uniqueDocId); // COMMENTED OUT
    
    formData.append('splitter', JSON.stringify({ 
      config: { 
        chunkSize: 1200,
        chunkOverlap: 120
      } 
    }));
    
    formData.append('metadata', JSON.stringify({ 
      test: 'auto-docid-generation',
      timestamp: uniqueTimestamp,
      document_type: 'auto_generated',
      version: '1.0',
      approach: 'no_docid_provided'
    }));
    
    formData.append('replaceExisting', 'true');
    formData.append('createNewDocStore', 'false');
    
    console.log(`📄 Filename: auto-gen-doc-${uniqueTimestamp}.pdf`);
    console.log(`📋 No docId provided - testing auto-generation`);
    
    const uploadResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/upsert/${storeId}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${FLOWISE_API_KEY}`,
        ...formData.getHeaders()
      },
      body: formData
    });
    
    console.log(`📡 Upload response status: ${uploadResponse.status}`);
    
    if (uploadResponse.ok) {
      const result = await uploadResponse.json();
      console.log('✅ Upload successful with auto-generated docId!');
      console.log(`📊 Chunks added: ${result.numAdded}`);
      console.log(`📋 Auto-generated Document ID: ${result.docId}`);
      
      if (result.addedDocs && result.addedDocs.length > 0) {
        console.log('\n📝 Sample content chunks:');
        result.addedDocs.forEach((doc, index) => {
          console.log(`  Chunk ${index + 1}: ${doc.pageContent?.substring(0, 100)}...`);
        });
      }
      
      // Wait for processing
      console.log('\n⏳ Waiting 5 seconds for processing...');
      await new Promise(resolve => setTimeout(resolve, 5000));
      
      // Check store statistics
      console.log('\n🔍 Checking Updated Store Statistics...');
      
      const storesResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/store`, {
        headers: { 'Authorization': `Bearer ${FLOWISE_API_KEY}` }
      });
      
      if (storesResponse.ok) {
        const stores = await storesResponse.json();
        const targetStore = stores.find(s => s.id === storeId);
        
        if (targetStore) {
          console.log('🏪 Updated Store Statistics:');
          console.log(`  Total Chunks: ${targetStore.totalChunks || 0}`);
          console.log(`  Total Characters: ${targetStore.totalChars || 0}`);
          console.log(`  Loaders Count: ${targetStore.loaders?.length || 0}`);
          
          // Look for the auto-generated loader
          if (targetStore.loaders && result.docId) {
            const autoLoader = targetStore.loaders.find(l => l.id === result.docId);
            if (autoLoader) {
              console.log(`✅ Auto-generated loader found: ${autoLoader.id}`);
              console.log(`  Name: ${autoLoader.name || 'unnamed'}`);
            } else {
              console.log(`❌ Auto-generated loader ${result.docId} not found in store`);
            }
          }
        }
      }
      
      // Try to get chunks from the auto-generated loader
      if (result.docId) {
        console.log('\n📄 Checking Auto-Generated Loader Chunks...');
        
        const chunksResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/chunks/${storeId}/${result.docId}/1`, {
          headers: { 'Authorization': `Bearer ${FLOWISE_API_KEY}` }
        });
        
        if (chunksResponse.ok) {
          const chunksData = await chunksResponse.json();
          console.log('📊 Auto-Generated Loader Statistics:');
          console.log(`  Total Chunks: ${chunksData.totalChunks || chunksData.chunks?.length || 0}`);
          console.log(`  Total Characters: ${chunksData.totalChars || 0}`);
          console.log(`  Status: ${chunksData.file?.status}`);
          console.log(`  Files: ${chunksData.file?.files?.length || 0}`);
          
          if (chunksData.chunks && chunksData.chunks.length > 0) {
            console.log('✅ Chunks successfully created in auto-generated loader!');
            console.log(`📝 Sample chunk: ${chunksData.chunks[0].pageContent?.substring(0, 100)}...`);
          } else {
            console.log('❌ No chunks found in auto-generated loader');
          }
        } else {
          console.log(`❌ Failed to get chunks from auto-generated loader: ${chunksResponse.status}`);
        }
      }
      
      // Test vector search
      console.log('\n🔍 Testing Vector Search for Auto-Generated Content...');
      
      const searchResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/vectorstore/query`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${FLOWISE_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          storeId: storeId,
          query: `auto-generated document ${uniqueTimestamp}`
        })
      });
      
      if (searchResponse.ok) {
        const searchData = await searchResponse.json();
        console.log(`🔍 Search results: ${searchData.docs?.length || 0} documents (${searchData.timeTaken}ms)`);
        
        if (searchData.docs && searchData.docs.length > 0) {
          const relevantResult = searchData.docs.find(doc => 
            doc.pageContent?.includes('AUTO-GENERATED DOCUMENT') ||
            doc.pageContent?.includes(uniqueTimestamp.toString())
          );
          
          if (relevantResult) {
            console.log('✅ Auto-generated content found in vector search!');
            console.log(`📄 Content: ${relevantResult.pageContent?.substring(0, 100)}...`);
          } else {
            console.log('⚠️ Auto-generated content not yet indexed in vector search');
          }
        }
      }
      
    } else {
      const errorText = await uploadResponse.text();
      console.log('❌ Upload failed:');
      console.log(errorText);
      
      // Parse the error to understand the issue
      try {
        const errorObj = JSON.parse(errorText);
        if (errorObj.message) {
          console.log(`📋 Error message: ${errorObj.message}`);
          
          if (errorObj.message.includes('SASL')) {
            console.log('🔍 Analysis: Database authentication issue (infrastructure)');
          } else if (errorObj.message.includes('not found')) {
            console.log('🔍 Analysis: Auto-generation attempted but failed');
          }
        }
      } catch (e) {
        console.log('📋 Raw error response received');
      }
    }
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
  }
}

function createTestPDF(title, content) {
  const contentLines = content.split('\n').filter(line => line.trim());
  let pdfContent = '';
  
  contentLines.forEach(line => {
    const trimmedLine = line.trim();
    if (trimmedLine) {
      pdfContent += `0 -15 Td\n(${trimmedLine}) Tj\n`;
    }
  });
  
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
/Length ${content.length + title.length + 500}
>>
stream
BT
/F1 16 Tf
50 750 Td
(${title}) Tj
0 -30 Td
/F1 12 Tf
${pdfContent}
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
0000000${(800 + content.length + title.length).toString().padStart(3, '0')} 00000 n 
trailer
<<
/Size 6
/Root 1 0 R
>>
startxref
${900 + content.length + title.length}
%%EOF`);
}

testNoDocIdUpload()
  .then(() => {
    console.log('\n✅ No docId upload test complete!');
    console.log('💡 This test validates Flowise auto-generation capabilities.');
  })
  .catch(console.error);
