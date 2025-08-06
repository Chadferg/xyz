import fetch from 'node-fetch';
import dotenv from 'dotenv';

dotenv.config();

const FLOWISE_URL = process.env.FLOWISE_URL || 'https://flowise-l8hx.onrender.com';
const FLOWISE_API_KEY = process.env.FLOWISE_API_KEY;

async function testJsonApiApproach() {
  console.log('🧪 TESTING JSON API APPROACH (NO FILE UPLOAD)');
  console.log('=' .repeat(60));
  
  const storeId = '977a0660-2843-4ea0-bcd0-37e3194ceb1f';
  
  try {
    // Test 1: Pure JSON approach with plainText loader
    console.log('\n📤 Test 1: JSON API with PlainText Loader...');
    
    const uniqueTimestamp = Date.now();
    const uniqueDocId = `json_${uniqueTimestamp}_${Math.random().toString(36).substr(2, 8)}`;
    
    const jsonPayload = {
      docId: uniqueDocId,
      metadata: {
        source: "Accordion & pages.pdf",
        test: "json-api-approach",
        timestamp: uniqueTimestamp,
        processingMethod: "json_api"
      },
      replaceExisting: true,
      createNewDocStore: false,
      loader: {
        name: "plainText",
        config: {
          text: `Accordion & Pages Documentation - JSON API Test

This document contains comprehensive information about accordion functionality and page management systems. The accordion system provides collapsible content sections that enhance user experience and optimize screen space utilization.

Advanced features include nested accordion structures, dynamic content loading, and responsive design patterns. The system supports multiple content types including text, images, and embedded components while maintaining optimal performance.

Implementation guidelines cover component initialization, event handling, and state management. The accordion system integrates seamlessly with existing page structures and supports customizable styling and behavior patterns.

This content is being processed via the JSON API approach, bypassing the traditional file upload mechanism and directly providing text content for embedding generation.`
        }
      },
      splitter: {
        name: "recursiveCharacterTextSplitter",
        config: {
          chunkSize: 1000,
          chunkOverlap: 100
        }
      }
    };
    
    console.log(`📋 Using unique docId: ${uniqueDocId}`);
    console.log(`📄 Text content length: ${jsonPayload.loader.config.text.length} characters`);
    
    const jsonResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/upsert/${storeId}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${FLOWISE_API_KEY}`,
        'Content-Type': 'application/json',
        'Accept': '*/*'
      },
      body: JSON.stringify(jsonPayload)
    });
    
    console.log(`📡 JSON API response status: ${jsonResponse.status}`);
    
    if (jsonResponse.ok) {
      const jsonResult = await jsonResponse.json();
      console.log('✅ JSON API upload successful!');
      console.log(`📊 Chunks added: ${jsonResult.numAdded || 'N/A'}`);
      console.log(`📋 Document ID: ${jsonResult.docId || 'N/A'}`);
      
      if (jsonResult.addedDocs && jsonResult.addedDocs.length > 0) {
        console.log('\n📝 Generated chunks:');
        jsonResult.addedDocs.forEach((doc, index) => {
          console.log(`  Chunk ${index + 1}: ${doc.pageContent?.substring(0, 100)}...`);
        });
      }
      
      // Wait for processing
      console.log('\n⏳ Waiting 5 seconds for processing...');
      await new Promise(resolve => setTimeout(resolve, 5000));
      
      // Check if new content appears in search
      console.log('\n🔍 Testing search for new JSON content...');
      
      const searchResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/vectorstore/query`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${FLOWISE_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          storeId: storeId,
          query: "accordion pages documentation JSON API"
        })
      });
      
      if (searchResponse.ok) {
        const searchData = await searchResponse.json();
        console.log(`🔍 Search results: ${searchData.docs?.length || 0} documents (${searchData.timeTaken}ms)`);
        
        if (searchData.docs && searchData.docs.length > 0) {
          const newContent = searchData.docs.find(doc => 
            doc.metadata?.processingMethod === 'json_api' ||
            doc.metadata?.test === 'json-api-approach'
          );
          
          if (newContent) {
            console.log('✅ New JSON content found in search results!');
            console.log(`📄 Content: ${newContent.pageContent?.substring(0, 100)}...`);
            console.log(`📋 Metadata: ${JSON.stringify(newContent.metadata).substring(0, 100)}...`);
          } else {
            console.log('⚠️ New JSON content not yet indexed in search');
            console.log('📄 Top result:', searchData.docs[0]?.pageContent?.substring(0, 100) + '...');
          }
        }
      }
      
    } else {
      const jsonError = await jsonResponse.text();
      console.log('❌ JSON API upload failed:');
      console.log(jsonError);
      
      // Parse the error to understand the issue
      try {
        const errorObj = JSON.parse(jsonError);
        if (errorObj.message) {
          console.log(`📋 Error message: ${errorObj.message}`);
        }
      } catch (e) {
        console.log('📋 Raw error response received');
      }
    }
    
    // Test 2: JSON approach with complete configuration
    console.log('\n📤 Test 2: JSON API with Complete Configuration...');
    
    const uniqueDocId2 = `json_complete_${uniqueTimestamp}_${Math.random().toString(36).substr(2, 8)}`;
    
    const completeJsonPayload = {
      docId: uniqueDocId2,
      metadata: {
        source: "Complete Configuration Test",
        test: "json-api-complete",
        timestamp: uniqueTimestamp,
        processingMethod: "json_api_complete"
      },
      replaceExisting: true,
      createNewDocStore: false,
      loader: {
        name: "plainText",
        config: {
          text: `Complete Configuration Test Document

This is a test document using the complete JSON API configuration approach. It includes all necessary components for proper document processing and embedding generation.

The document contains multiple sections to test chunking behavior:

Section 1: Introduction
This section introduces the complete configuration approach for document processing via JSON API.

Section 2: Technical Details
Technical implementation details include proper configuration of loaders, splitters, embeddings, and vector stores.

Section 3: Testing Methodology
The testing methodology validates that the JSON API approach can successfully create embeddings and make them searchable.

Section 4: Expected Results
Expected results include successful chunk creation, embedding generation, and searchability of the processed content.`
        }
      },
      splitter: {
        name: "recursiveCharacterTextSplitter",
        config: {
          chunkSize: 500,
          chunkOverlap: 50
        }
      },
      embedding: {
        name: "openAIEmbeddings",
        config: {}
      },
      vectorStore: {
        name: "faiss",
        config: {}
      },
      recordManager: {
        name: "postgresRecordManager",
        config: {}
      }
    };
    
    console.log(`📋 Using unique docId: ${uniqueDocId2}`);
    console.log(`📄 Text content length: ${completeJsonPayload.loader.config.text.length} characters`);
    
    const completeResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/upsert/${storeId}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${FLOWISE_API_KEY}`,
        'Content-Type': 'application/json',
        'Accept': '*/*'
      },
      body: JSON.stringify(completeJsonPayload)
    });
    
    console.log(`📡 Complete JSON API response status: ${completeResponse.status}`);
    
    if (completeResponse.ok) {
      const completeResult = await completeResponse.json();
      console.log('✅ Complete JSON API upload successful!');
      console.log(`📊 Chunks added: ${completeResult.numAdded || 'N/A'}`);
      console.log(`📋 Document ID: ${completeResult.docId || 'N/A'}`);
      
      if (completeResult.addedDocs && completeResult.addedDocs.length > 0) {
        console.log('\n📝 Generated chunks from complete config:');
        completeResult.addedDocs.forEach((doc, index) => {
          console.log(`  Chunk ${index + 1}: ${doc.pageContent?.substring(0, 80)}...`);
        });
      }
      
    } else {
      const completeError = await completeResponse.text();
      console.log('❌ Complete JSON API upload failed:');
      console.log(completeError);
    }
    
    // Test 3: Check updated store statistics
    console.log('\n📊 Test 3: Checking Updated Store Statistics...');
    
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
        console.log(`  Status: ${targetStore.status}`);
        
        // Check if new loaders were created
        if (targetStore.loaders) {
          console.log('\n🔧 Current Loaders:');
          targetStore.loaders.forEach((loader, index) => {
            console.log(`  Loader ${index + 1}: ${loader.id} (${loader.name || 'unnamed'})`);
          });
          
          // Look for our new loaders
          const newLoader1 = targetStore.loaders.find(l => l.id === uniqueDocId);
          const newLoader2 = targetStore.loaders.find(l => l.id === uniqueDocId2);
          
          if (newLoader1) {
            console.log(`✅ New loader 1 found: ${newLoader1.id}`);
          }
          if (newLoader2) {
            console.log(`✅ New loader 2 found: ${newLoader2.id}`);
          }
          if (!newLoader1 && !newLoader2) {
            console.log('❌ No new loaders found in store');
          }
        }
      }
    }
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
  }
}

testJsonApiApproach()
  .then(() => {
    console.log('\n✅ JSON API approach test complete!');
    console.log('💡 This approach bypasses file uploads entirely.');
    console.log('🎯 If successful, we can implement direct text-based embedding generation.');
    console.log('📋 Key benefits:');
    console.log('   - No file upload limitations');
    console.log('   - Direct text processing');
    console.log('   - Complete configuration control');
    console.log('   - Unique docId per document for dashboard persistence');
  })
  .catch(console.error);
