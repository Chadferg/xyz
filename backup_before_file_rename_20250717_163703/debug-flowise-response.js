import fetch from 'node-fetch';
import dotenv from 'dotenv';

dotenv.config();

const FLOWISE_URL = process.env.FLOWISE_URL || 'https://flowise-l8hx.onrender.com';
const FLOWISE_API_KEY = process.env.FLOWISE_API_KEY;

async function debugFlowiseResponse() {
  console.log('🔍 DEBUGGING FLOWISE API RESPONSES');
  console.log('=' .repeat(60));
  
  const storeId = '977a0660-2843-4ea0-bcd0-37e3194ceb1f';
  const loaderId = '79c75af1-ab5a-4894-b219-d1a019e3959f';
  
  try {
    // Test 1: Check what we get from chunks endpoint
    console.log('\n📄 Test 1: Raw Chunks Response...');
    const chunksUrl = `${FLOWISE_URL}/api/v1/document-store/chunks/${storeId}/${loaderId}`;
    console.log('URL:', chunksUrl);
    
    const chunksResponse = await fetch(chunksUrl, {
      headers: { 'Authorization': `Bearer ${FLOWISE_API_KEY}` }
    });
    
    console.log('Status:', chunksResponse.status);
    console.log('Headers:', Object.fromEntries(chunksResponse.headers.entries()));
    
    const chunksText = await chunksResponse.text();
    console.log('Response (first 500 chars):', chunksText.substring(0, 500));
    
    // Test 2: Try a simpler endpoint - list all stores
    console.log('\n📋 Test 2: List All Stores...');
    const storesUrl = `${FLOWISE_URL}/api/v1/document-store/store`;
    console.log('URL:', storesUrl);
    
    const storesResponse = await fetch(storesUrl, {
      headers: { 'Authorization': `Bearer ${FLOWISE_API_KEY}` }
    });
    
    console.log('Status:', storesResponse.status);
    
    if (storesResponse.ok) {
      const stores = await storesResponse.json();
      console.log('Found stores:', stores.length);
      
      // Find our target store
      const targetStore = stores.find(s => s.id === storeId);
      if (targetStore) {
        console.log('✅ Target store found:', {
          id: targetStore.id,
          name: targetStore.name,
          description: targetStore.description
        });
      } else {
        console.log('❌ Target store not found in list');
      }
    } else {
      const storesText = await storesResponse.text();
      console.log('Stores response error:', storesText.substring(0, 200));
    }
    
    // Test 3: Try to get store details
    console.log('\n⚙️ Test 3: Store Details...');
    const storeUrl = `${FLOWISE_URL}/api/v1/document-store/${storeId}`;
    console.log('URL:', storeUrl);
    
    const storeResponse = await fetch(storeUrl, {
      headers: { 'Authorization': `Bearer ${FLOWISE_API_KEY}` }
    });
    
    console.log('Status:', storeResponse.status);
    const storeText = await storeResponse.text();
    console.log('Response (first 500 chars):', storeText.substring(0, 500));
    
    // Test 4: Check if the loader ID exists
    console.log('\n🔧 Test 4: Check Loader Existence...');
    
    // Try different chunk endpoints
    const endpoints = [
      `/api/v1/document-store/chunks/${storeId}`,
      `/api/v1/document-store/chunks/${storeId}/${loaderId}/all`,
      `/api/v1/document-store/chunks/${storeId}/${loaderId}/1`
    ];
    
    for (const endpoint of endpoints) {
      const url = `${FLOWISE_URL}${endpoint}`;
      console.log(`\nTrying: ${url}`);
      
      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${FLOWISE_API_KEY}` }
      });
      
      console.log(`Status: ${response.status}`);
      
      if (response.ok) {
        try {
          const data = await response.json();
          console.log('✅ Success! Data:', {
            type: typeof data,
            keys: Object.keys(data),
            hasChunks: !!data.chunks,
            chunkCount: data.chunks?.length || 0
          });
        } catch (e) {
          console.log('❌ JSON parse error');
        }
      } else {
        const text = await response.text();
        console.log(`❌ Error: ${text.substring(0, 100)}`);
      }
    }
    
  } catch (error) {
    console.error('\n❌ Debug failed:', error.message);
  }
}

debugFlowiseResponse()
  .then(() => console.log('\n✅ Debug complete!'))
  .catch(console.error);
