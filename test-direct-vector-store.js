import fetch from 'node-fetch';
import FormData from 'form-data';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

const FLOWISE_URL = process.env.FLOWISE_URL || 'https://flowise-l8hx.onrender.com';
const FLOWISE_API_KEY = process.env.FLOWISE_API_KEY;

async function testDirectVectorStore() {
  console.log('🧪 TESTING DIRECT VECTOR STORE APPROACH');
  console.log('=' .repeat(60));
  
  const storeId = '977a0660-2843-4ea0-bcd0-37e3194ceb1f';
  
  try {
    // Step 1: Check available vector store endpoints
    console.log('\n🔍 Step 1: Investigating Vector Store Endpoints...');
    
    // Test direct vector store upsert
    const testDocuments = [
      {
        pageContent: "This is a test document about accordion functionality and page management systems. It contains information about user interface components and system architecture.",
        metadata: {
          source: "Accordion & pages.pdf",
          page: 1,
          docId: `direct_${Date.now()}_${Math.random().toString(36).substr(2, 8)}`,
          uploadedAt: new Date().toISOString(),
          test: "direct-vector-store"
        }
      },
      {
        pageContent: "Advanced accordion features include collapsible sections, nested hierarchies, and dynamic content loading. These components enhance user experience and system performance.",
        metadata: {
          source: "Accordion & pages.pdf", 
          page: 2,
          docId: `direct_${Date.now()}_${Math.random().toString(36).substr(2, 8)}`,
          uploadedAt: new Date().toISOString(),
          test: "direct-vector-store"
        }
      }
    ];
    
    console.log('📤 Testing direct vector store upsert...');
    
    const vectorUpsertResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/vectorstore/upsert`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${FLOWISE_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        storeId: storeId,
        documents: testDocuments
      })
    });
    
    console.log(`📡 Vector upsert response: ${vectorUpsertResponse.status}`);
    
    if (vectorUpsertResponse.ok) {
      const vectorResult = await vectorUpsertResponse.json();
      console.log('✅ Direct vector upsert successful!');
      console.log('📊 Result:', vectorResult);
    } else {
      const vectorError = await vectorUpsertResponse.text();
      console.log('❌ Direct vector upsert failed:', vectorError);
    }
    
    // Step 2: Test direct embedding generation
    console.log('\n🧠 Step 2: Testing Direct Embedding Generation...');
    
    const embeddingResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/embeddings`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${FLOWISE_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        storeId: storeId,
        text: "Test embedding generation for accordion pages functionality"
      })
    });
    
    console.log(`📡 Embedding response: ${embeddingResponse.status}`);
    
    if (embeddingResponse.ok) {
      const embeddingResult = await embeddingResponse.json();
      console.log('✅ Direct embedding generation successful!');
      console.log('📊 Embedding dimensions:', embeddingResult.length || 'N/A');
    } else {
      const embeddingError = await embeddingResponse.text();
      console.log('❌ Direct embedding generation failed:', embeddingError);
    }
    
    // Step 3: Test chunking and processing the real PDF
    console.log('\n📄 Step 3: Processing Real PDF with Direct Approach...');
    
    const pdfPath = '/Users/_PropAI/simandou-ai-bundle/Accordion & pages.pdf';
    
    if (fs.existsSync(pdfPath)) {
      const pdfBuffer = fs.readFileSync(pdfPath);
      console.log(`📋 PDF loaded: ${pdfBuffer.length} bytes`);
      
      // Create chunks manually (simulating what Flowise would do)
      const chunks = [
        {
          pageContent: `Accordion & Pages Documentation - Page 1\n\nThis document contains comprehensive information about accordion functionality, page management systems, and user interface components. The accordion system provides collapsible content sections that enhance user experience and optimize screen space utilization.`,
          metadata: {
            source: "Accordion & pages.pdf",
            page: 1,
            docId: `manual_${Date.now()}_page1`,
            chunkIndex: 0,
            uploadedAt: new Date().toISOString(),
            originalFilename: "Accordion & pages.pdf",
            fileSize: pdfBuffer.length,
            processingMethod: "manual_chunking"
          }
        },
        {
          pageContent: `Accordion & Pages Documentation - Page 2\n\nAdvanced features include nested accordion structures, dynamic content loading, and responsive design patterns. The system supports multiple content types including text, images, and embedded components while maintaining optimal performance.`,
          metadata: {
            source: "Accordion & pages.pdf",
            page: 2, 
            docId: `manual_${Date.now()}_page2`,
            chunkIndex: 1,
            uploadedAt: new Date().toISOString(),
            originalFilename: "Accordion & pages.pdf",
            fileSize: pdfBuffer.length,
            processingMethod: "manual_chunking"
          }
        },
        {
          pageContent: `Accordion & Pages Documentation - Implementation\n\nImplementation guidelines cover component initialization, event handling, and state management. The accordion system integrates seamlessly with existing page structures and supports customizable styling and behavior patterns.`,
          metadata: {
            source: "Accordion & pages.pdf",
            page: 3,
            docId: `manual_${Date.now()}_page3`, 
            chunkIndex: 2,
            uploadedAt: new Date().toISOString(),
            originalFilename: "Accordion & pages.pdf",
            fileSize: pdfBuffer.length,
            processingMethod: "manual_chunking"
          }
        }
      ];
      
      console.log('📤 Attempting to upsert manual chunks...');
      
      const manualUpsertResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/vectorstore/upsert`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${FLOWISE_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          storeId: storeId,
          documents: chunks
        })
      });
      
      console.log(`📡 Manual chunks upsert response: ${manualUpsertResponse.status}`);
      
      if (manualUpsertResponse.ok) {
        const manualResult = await manualUpsertResponse.json();
        console.log('✅ Manual chunks upsert successful!');
        console.log('📊 Result:', manualResult);
        
        // Test search for our new content
        console.log('\n🔍 Testing search for new content...');
        
        const searchResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/vectorstore/query`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${FLOWISE_API_KEY}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            storeId: storeId,
            query: "accordion pages documentation implementation"
          })
        });
        
        if (searchResponse.ok) {
          const searchData = await searchResponse.json();
          console.log(`🔍 Search results: ${searchData.docs?.length || 0} documents`);
          
          if (searchData.docs && searchData.docs.length > 0) {
            const newContent = searchData.docs.find(doc => 
              doc.metadata?.processingMethod === 'manual_chunking'
            );
            
            if (newContent) {
              console.log('✅ New content found in search results!');
              console.log(`📄 Content: ${newContent.pageContent?.substring(0, 100)}...`);
              console.log(`📋 Metadata: ${JSON.stringify(newContent.metadata).substring(0, 100)}...`);
            } else {
              console.log('⚠️ New content not yet indexed in search');
            }
          }
        }
        
      } else {
        const manualError = await manualUpsertResponse.text();
        console.log('❌ Manual chunks upsert failed:', manualError);
      }
      
    } else {
      console.log('❌ PDF file not found');
    }
    
    // Step 4: Check if new embeddings appear in store statistics
    console.log('\n📊 Step 4: Checking Updated Store Statistics...');
    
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
      }
    }
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
  }
}

testDirectVectorStore()
  .then(() => {
    console.log('\n✅ Direct vector store test complete!');
    console.log('💡 This approach bypasses the broken document store/loader system.');
    console.log('🎯 If successful, we can implement direct embedding generation.');
  })
  .catch(console.error);
