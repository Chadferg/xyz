import fetch from 'node-fetch';
import FormData from 'form-data';
import dotenv from 'dotenv';

dotenv.config();

const FLOWISE_URL = process.env.FLOWISE_URL || 'https://flowise-l8hx.onrender.com';
const FLOWISE_API_KEY = process.env.FLOWISE_API_KEY;

async function testExistingLoaderIds() {
  console.log('🧪 TESTING WITH EXISTING LOADER IDS');
  console.log('=' .repeat(60));
  
  const storeId = '977a0660-2843-4ea0-bcd0-37e3194ceb1f';
  
  try {
    // First, get the current loaders from the store
    console.log('\n📋 Step 1: Getting Existing Loader IDs...');
    
    const storesResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/store`, {
      headers: { 'Authorization': `Bearer ${FLOWISE_API_KEY}` }
    });
    
    if (!storesResponse.ok) {
      throw new Error('Failed to get store information');
    }
    
    const stores = await storesResponse.json();
    const targetStore = stores.find(s => s.id === storeId);
    
    if (!targetStore || !targetStore.loaders) {
      throw new Error('Store or loaders not found');
    }
    
    console.log('🏪 Current Store Loaders:');
    targetStore.loaders.forEach((loader, index) => {
      console.log(`  ${index + 1}. ${loader.id} (${loader.name || 'unnamed'})`);
    });
    
    // Test 1: Use the main loader ID that we know exists
    const existingLoaderId = '79c75af1-ab5a-4894-b219-d1a019e3959f';
    console.log(`\n📤 Test 1: Using Existing Loader ID: ${existingLoaderId}`);
    
    const testPdf = Buffer.from(`%PDF-1.4
1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj
2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj
3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents 4 0 R>>endobj
4 0 obj<</Length 80>>stream
BT /F1 12 Tf 100 700 Td (Test Document with Existing Loader ID) Tj ET
endstream endobj
xref 0 5
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000273 00000 n 
trailer<</Size 5/Root 1 0 R>>
startxref 353
%%EOF`);
    
    const formData = new FormData();
    formData.append('files', testPdf, {
      filename: 'test-existing-loader.pdf',
      contentType: 'application/pdf'
    });
    
    formData.append('docId', existingLoaderId); // Use existing loader ID
    formData.append('splitter', JSON.stringify({ config: { chunkSize: 1000 } }));
    formData.append('metadata', JSON.stringify({ 
      test: 'existing-loader-id',
      timestamp: Date.now(),
      approach: 'reuse_existing_loader'
    }));
    formData.append('replaceExisting', 'true');
    formData.append('createNewDocStore', 'false');
    
    const existingResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/upsert/${storeId}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${FLOWISE_API_KEY}`,
        ...formData.getHeaders()
      },
      body: formData
    });
    
    console.log(`📡 Existing loader response: ${existingResponse.status}`);
    
    if (existingResponse.ok) {
      const existingResult = await existingResponse.json();
      console.log('✅ Upload with existing loader ID successful!');
      console.log(`📊 Chunks added: ${existingResult.numAdded || 'N/A'}`);
      console.log(`📋 Document ID: ${existingResult.docId || 'N/A'}`);
      
      if (existingResult.addedDocs && existingResult.addedDocs.length > 0) {
        console.log('\n📝 Generated chunks:');
        existingResult.addedDocs.forEach((doc, index) => {
          console.log(`  Chunk ${index + 1}: ${doc.pageContent?.substring(0, 100)}...`);
        });
      }
    } else {
      const existingError = await existingResponse.text();
      console.log('❌ Upload with existing loader ID failed:');
      console.log(existingError);
    }
    
    // Test 2: Try with JSON API using existing loader ID
    console.log(`\n📤 Test 2: JSON API with Existing Loader ID: ${existingLoaderId}`);
    
    const jsonPayload = {
      docId: existingLoaderId,
      metadata: {
        test: 'json-existing-loader',
        timestamp: Date.now(),
        approach: 'json_reuse_existing_loader'
      },
      replaceExisting: true,
      createNewDocStore: false,
      loader: {
        name: "plainText",
        config: {
          text: `Test Document with Existing Loader ID - JSON Approach

This document is testing whether using an existing loader ID allows successful upload and embedding generation. The hypothesis is that we should reuse existing loader IDs rather than generating new ones.

If this approach works, it means the dashboard persistence issue is not about unique loader IDs, but about reusing the existing infrastructure properly.

This test will help determine the correct approach for implementing dashboard persistence in the Flowise document store system.`
        }
      },
      splitter: {
        name: "recursiveCharacterTextSplitter",
        config: {
          chunkSize: 800,
          chunkOverlap: 80
        }
      }
    };
    
    const jsonResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/upsert/${storeId}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${FLOWISE_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(jsonPayload)
    });
    
    console.log(`📡 JSON with existing loader response: ${jsonResponse.status}`);
    
    if (jsonResponse.ok) {
      const jsonResult = await jsonResponse.json();
      console.log('✅ JSON API with existing loader ID successful!');
      console.log(`📊 Chunks added: ${jsonResult.numAdded || 'N/A'}`);
      console.log(`📋 Document ID: ${jsonResult.docId || 'N/A'}`);
      
      if (jsonResult.addedDocs && jsonResult.addedDocs.length > 0) {
        console.log('\n📝 Generated chunks from JSON:');
        jsonResult.addedDocs.forEach((doc, index) => {
          console.log(`  Chunk ${index + 1}: ${doc.pageContent?.substring(0, 80)}...`);
        });
      }
    } else {
      const jsonError = await jsonResponse.text();
      console.log('❌ JSON API with existing loader ID failed:');
      console.log(jsonError);
    }
    
    // Test 3: Try with a different existing loader ID
    if (targetStore.loaders.length > 1) {
      const alternativeLoaderId = targetStore.loaders[1].id; // Use second loader
      console.log(`\n📤 Test 3: Alternative Existing Loader ID: ${alternativeLoaderId}`);
      
      const altJsonPayload = {
        docId: alternativeLoaderId,
        metadata: {
          test: 'alternative-existing-loader',
          timestamp: Date.now(),
          approach: 'alternative_loader_reuse'
        },
        replaceExisting: true,
        createNewDocStore: false,
        loader: {
          name: "plainText",
          config: {
            text: `Alternative Loader Test Document

Testing with a different existing loader ID to see if the issue is specific to one loader or affects all existing loaders in the system.

This helps determine if the problem is with specific loader configurations or a general infrastructure issue.`
          }
        },
        splitter: {
          name: "recursiveCharacterTextSplitter",
          config: {
            chunkSize: 600,
            chunkOverlap: 60
          }
        }
      };
      
      const altResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/upsert/${storeId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${FLOWISE_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(altJsonPayload)
      });
      
      console.log(`📡 Alternative loader response: ${altResponse.status}`);
      
      if (altResponse.ok) {
        const altResult = await altResponse.json();
        console.log('✅ Alternative loader ID successful!');
        console.log(`📊 Chunks added: ${altResult.numAdded || 'N/A'}`);
      } else {
        const altError = await altResponse.text();
        console.log('❌ Alternative loader ID failed:');
        console.log(altError);
      }
    }
    
    // Test 4: Check if any new content was added
    console.log('\n🔍 Test 4: Checking for New Content...');
    
    const searchResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/vectorstore/query`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${FLOWISE_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        storeId: storeId,
        query: "existing loader ID test document"
      })
    });
    
    if (searchResponse.ok) {
      const searchData = await searchResponse.json();
      console.log(`🔍 Search results: ${searchData.docs?.length || 0} documents`);
      
      if (searchData.docs && searchData.docs.length > 0) {
        const newContent = searchData.docs.find(doc => 
          doc.metadata?.test?.includes('existing-loader') ||
          doc.metadata?.approach?.includes('existing_loader')
        );
        
        if (newContent) {
          console.log('✅ New content with existing loader found!');
          console.log(`📄 Content: ${newContent.pageContent?.substring(0, 100)}...`);
        } else {
          console.log('⚠️ No new content found in search results');
        }
      }
    }
    
    // Test 5: Check updated store statistics
    console.log('\n📊 Test 5: Checking Updated Store Statistics...');
    
    const finalStoresResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/store`, {
      headers: { 'Authorization': `Bearer ${FLOWISE_API_KEY}` }
    });
    
    if (finalStoresResponse.ok) {
      const finalStores = await finalStoresResponse.json();
      const finalTargetStore = finalStores.find(s => s.id === storeId);
      
      if (finalTargetStore) {
        console.log('🏪 Final Store Statistics:');
        console.log(`  Total Chunks: ${finalTargetStore.totalChunks || 0}`);
        console.log(`  Total Characters: ${finalTargetStore.totalChars || 0}`);
        console.log(`  Loaders Count: ${finalTargetStore.loaders?.length || 0}`);
        console.log(`  Status: ${finalTargetStore.status}`);
      }
    }
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
  }
}

testExistingLoaderIds()
  .then(() => {
    console.log('\n✅ Existing loader IDs test complete!');
    console.log('💡 This test determines if we should reuse existing loader IDs.');
    console.log('🎯 Key insight: Dashboard persistence might require reusing existing loaders.');
  })
  .catch(console.error);
