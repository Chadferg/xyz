import fetch from 'node-fetch';
import dotenv from 'dotenv';

dotenv.config();

const FLOWISE_URL = process.env.FLOWISE_URL || 'https://flowise-l8hx.onrender.com';
const FLOWISE_API_KEY = process.env.FLOWISE_API_KEY;

async function testLoaderPersistence() {
  console.log('🔍 TESTING FLOWISE LOADER PERSISTENCE ISSUE');
  console.log('=' .repeat(60));
  
  const storeId = '977a0660-2843-4ea0-bcd0-37e3194ceb1f';
  const loaderId = '79c75af1-ab5a-4894-b219-d1a019e3959f';
  
  try {
    // Step 1: Check current loader state
    console.log('\n📊 Step 1: Checking Current Loader State...');
    
    const chunksResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/chunks/${storeId}/${loaderId}/1`, {
      headers: { 'Authorization': `Bearer ${FLOWISE_API_KEY}` }
    });
    
    if (chunksResponse.ok) {
      const chunksData = await chunksResponse.json();
      console.log('📄 Current loader state:', {
        totalChunks: chunksData.totalChunks || 0,
        totalChars: chunksData.totalChars || 0,
        status: chunksData.file?.status,
        loaderId: chunksData.file?.id,
        loaderName: chunksData.file?.loaderName,
        filesCount: chunksData.file?.files?.length || 0
      });
      
      if (chunksData.file?.files) {
        console.log('📁 Files in loader:');
        chunksData.file.files.forEach((file, index) => {
          console.log(`  File ${index + 1}: ${file.name} (${file.size} bytes)`);
        });
      }
      
      if (chunksData.chunks && chunksData.chunks.length > 0) {
        console.log(`📝 Found ${chunksData.chunks.length} chunks in current page`);
        console.log('Sample chunk:', chunksData.chunks[0].pageContent?.substring(0, 100) + '...');
      } else {
        console.log('❌ No chunks found in current page');
      }
    } else {
      console.log('❌ Failed to get loader state:', chunksResponse.status);
    }
    
    // Step 2: Check all pages of chunks
    console.log('\n📄 Step 2: Checking All Chunk Pages...');
    
    let totalChunksFound = 0;
    let pageNum = 1;
    let hasMorePages = true;
    
    while (hasMorePages && pageNum <= 10) { // Limit to 10 pages to avoid infinite loop
      const pageResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/chunks/${storeId}/${loaderId}/${pageNum}`, {
        headers: { 'Authorization': `Bearer ${FLOWISE_API_KEY}` }
      });
      
      if (pageResponse.ok) {
        const pageData = await pageResponse.json();
        const pageChunks = pageData.chunks?.length || 0;
        
        if (pageChunks > 0) {
          console.log(`  Page ${pageNum}: ${pageChunks} chunks`);
          totalChunksFound += pageChunks;
          pageNum++;
        } else {
          hasMorePages = false;
        }
      } else {
        hasMorePages = false;
      }
    }
    
    console.log(`📊 Total chunks found across all pages: ${totalChunksFound}`);
    
    // Step 3: Check store-level statistics
    console.log('\n🏪 Step 3: Checking Store-Level Statistics...');
    
    const storesResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/store`, {
      headers: { 'Authorization': `Bearer ${FLOWISE_API_KEY}` }
    });
    
    if (storesResponse.ok) {
      const stores = await storesResponse.json();
      const targetStore = stores.find(s => s.id === storeId);
      
      if (targetStore) {
        console.log('🏪 Store statistics:', {
          name: targetStore.name,
          totalChunks: targetStore.totalChunks || 0,
          totalChars: targetStore.totalChars || 0,
          loadersCount: targetStore.loaders?.length || 0,
          status: targetStore.status
        });
        
        if (targetStore.loaders) {
          console.log('🔧 Loaders in store:');
          targetStore.loaders.forEach((loader, index) => {
            console.log(`  Loader ${index + 1}: ${loader.id} (${loader.name || 'unnamed'})`);
          });
        }
      } else {
        console.log('❌ Store not found in list');
      }
    }
    
    // Step 4: Test vector search to see what's actually searchable
    console.log('\n🔍 Step 4: Testing Vector Search Capabilities...');
    
    const searchQueries = [
      'contract agreement',
      'engineering specification',
      'technical requirements',
      'test document'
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
        console.log(`🔍 "${query}": ${searchData.docs?.length || 0} results (${searchData.timeTaken}ms)`);
        
        if (searchData.docs && searchData.docs.length > 0) {
          const topResult = searchData.docs[0];
          console.log(`  Top: ${topResult.pageContent?.substring(0, 80)}...`);
        }
      } else {
        console.log(`🔍 "${query}": Search failed (${searchResponse.status})`);
      }
    }
    
    // Step 5: Check if there's a database sync issue
    console.log('\n🔄 Step 5: Checking Database Synchronization...');
    
    // Wait a moment and check again to see if counts update
    console.log('⏳ Waiting 3 seconds and rechecking...');
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    const recheckResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/chunks/${storeId}/${loaderId}/1`, {
      headers: { 'Authorization': `Bearer ${FLOWISE_API_KEY}` }
    });
    
    if (recheckResponse.ok) {
      const recheckData = await recheckResponse.json();
      console.log('📄 Recheck loader state:', {
        totalChunks: recheckData.totalChunks || 0,
        totalChars: recheckData.totalChars || 0,
        status: recheckData.file?.status
      });
    }
    
  } catch (error) {
    console.error('\n❌ Persistence test failed:', error.message);
  }
}

testLoaderPersistence()
  .then(() => {
    console.log('\n✅ Loader persistence test complete!');
    console.log('💡 This helps identify if the dashboard display issue is due to:');
    console.log('   - Database persistence problems');
    console.log('   - UI refresh issues');
    console.log('   - Data synchronization delays');
  })
  .catch(console.error);
