import fetch from 'node-fetch';
import dotenv from 'dotenv';

dotenv.config();

const FLOWISE_URL = process.env.FLOWISE_URL || 'https://flowise-l8hx.onrender.com';
const FLOWISE_API_KEY = process.env.FLOWISE_API_KEY;

/**
 * Check if embeddings were actually created in the Flowise store
 */
async function checkFlowiseEmbeddings() {
  console.log('🔍 CHECKING FLOWISE EMBEDDINGS CREATION');
  console.log('=' .repeat(60));
  
  const storeId = '977a0660-2843-4ea0-bcd0-37e3194ceb1f'; // 00435-Contracts post-award
  const loaderId = '79c75af1-ab5a-4894-b219-d1a019e3959f'; // PDF loader ID
  
  try {
    // Step 1: Check document chunks
    console.log('\n📄 Step 1: Checking Document Chunks...');
    const chunksResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/chunks/${storeId}/${loaderId}`, {
      headers: { 'Authorization': `Bearer ${FLOWISE_API_KEY}` }
    });
    
    if (chunksResponse.ok) {
      const chunksData = await chunksResponse.json();
      console.log('✅ Chunks Response:', {
        totalChunks: chunksData.chunks?.length || 0,
        fileName: chunksData.file,
        storeName: chunksData.storeName
      });
      
      if (chunksData.chunks && chunksData.chunks.length > 0) {
        console.log('📝 Sample chunk:', {
          content: chunksData.chunks[0].pageContent?.substring(0, 100) + '...',
          metadata: chunksData.chunks[0].metadata
        });
      } else {
        console.log('❌ No chunks found - embeddings were not created');
      }
    } else {
      const errorText = await chunksResponse.text();
      console.log('❌ Chunks check failed:', chunksResponse.status, errorText);
    }
    
    // Step 2: Test vector search
    console.log('\n🔍 Step 2: Testing Vector Search...');
    const searchResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/vectorstore/query`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${FLOWISE_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        storeId: storeId,
        query: 'contract document test'
      })
    });
    
    if (searchResponse.ok) {
      const searchData = await searchResponse.json();
      console.log('✅ Vector Search Response:', {
        timeTaken: searchData.timeTaken,
        resultsCount: searchData.docs?.length || 0
      });
      
      if (searchData.docs && searchData.docs.length > 0) {
        console.log('📝 Sample search result:', {
          content: searchData.docs[0].pageContent?.substring(0, 100) + '...',
          score: searchData.docs[0].score,
          metadata: searchData.docs[0].metadata
        });
      } else {
        console.log('❌ No search results - vector store is empty');
      }
    } else {
      const errorText = await searchResponse.text();
      console.log('❌ Vector search failed:', searchResponse.status, errorText);
    }
    
    // Step 3: Check store configuration
    console.log('\n⚙️ Step 3: Checking Store Configuration...');
    const storeResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/${storeId}`, {
      headers: { 'Authorization': `Bearer ${FLOWISE_API_KEY}` }
    });
    
    if (storeResponse.ok) {
      const storeData = await storeResponse.json();
      console.log('✅ Store Configuration:', {
        name: storeData.name,
        hasVectorStore: !!storeData.vectorStore,
        hasEmbeddings: !!storeData.embeddings,
        documentCount: storeData.documentCount || 0
      });
    } else {
      const errorText = await storeResponse.text();
      console.log('❌ Store config check failed:', storeResponse.status, errorText);
    }
    
    // Step 4: Check all loaders in the store
    console.log('\n🔧 Step 4: Checking Available Loaders...');
    const loadersResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/loaders/${storeId}`, {
      headers: { 'Authorization': `Bearer ${FLOWISE_API_KEY}` }
    });
    
    if (loadersResponse.ok) {
      const loadersData = await loadersResponse.json();
      console.log('✅ Available Loaders:', loadersData);
    } else {
      console.log('❌ Loaders check failed:', loadersResponse.status);
    }
    
  } catch (error) {
    console.error('\n❌ Embeddings check failed:', error.message);
  }
}

// Run the check
checkFlowiseEmbeddings()
  .then(() => {
    console.log('\n✅ Embeddings check complete!');
  })
  .catch(console.error);
