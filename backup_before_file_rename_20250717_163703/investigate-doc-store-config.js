import fetch from 'node-fetch';
import dotenv from 'dotenv';

dotenv.config();

const FLOWISE_URL = process.env.FLOWISE_URL || 'https://flowise-l8hx.onrender.com';
const FLOWISE_API_KEY = process.env.FLOWISE_API_KEY;

async function investigateDocStoreConfig() {
  console.log('🔍 INVESTIGATING DOCUMENT STORE CONFIGURATION');
  console.log('=' .repeat(60));
  
  const storeId = '977a0660-2843-4ea0-bcd0-37e3194ceb1f';
  const templateStoreId = '893b5d24-a6cc-4af2-b1fe-04fa07d265cb';
  
  try {
    // Step 1: Get detailed store configuration
    console.log('\n⚙️ Step 1: Checking Store Configuration Details...');
    
    const storesResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/store`, {
      headers: { 'Authorization': `Bearer ${FLOWISE_API_KEY}` }
    });
    
    if (storesResponse.ok) {
      const stores = await storesResponse.json();
      const targetStore = stores.find(s => s.id === storeId);
      const templateStore = stores.find(s => s.id === templateStoreId);
      
      if (targetStore) {
        console.log('🎯 Target Store Configuration:');
        console.log('  Name:', targetStore.name);
        console.log('  Status:', targetStore.status);
        console.log('  Vector Store Config:', !!targetStore.vectorStoreConfig);
        console.log('  Embedding Config:', !!targetStore.embeddingConfig);
        console.log('  Record Manager Config:', !!targetStore.recordManagerConfig);
        console.log('  Workspace ID:', targetStore.workspaceId);
        
        // Look for configuration flags
        if (targetStore.vectorStoreConfig) {
          console.log('  Vector Store Details:', Object.keys(targetStore.vectorStoreConfig));
        }
        if (targetStore.recordManagerConfig) {
          console.log('  Record Manager Details:', Object.keys(targetStore.recordManagerConfig));
        }
        
        console.log('  All Config Keys:', Object.keys(targetStore));
      }
      
      if (templateStore) {
        console.log('\n📋 Template Store Configuration:');
        console.log('  Name:', templateStore.name);
        console.log('  Status:', templateStore.status);
        console.log('  All Config Keys:', Object.keys(templateStore));
      }
    }
    
    // Step 2: Check loader configurations in detail
    console.log('\n🔧 Step 2: Analyzing Loader Configurations...');
    
    const loaderId = '79c75af1-ab5a-4894-b219-d1a019e3959f';
    const chunksResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/chunks/${storeId}/${loaderId}/1`, {
      headers: { 'Authorization': `Bearer ${FLOWISE_API_KEY}` }
    });
    
    if (chunksResponse.ok) {
      const chunksData = await chunksResponse.json();
      
      if (chunksData.file) {
        console.log('📄 Loader Configuration:');
        console.log('  Loader ID:', chunksData.file.id);
        console.log('  Loader Name:', chunksData.file.loaderName);
        console.log('  Splitter ID:', chunksData.file.splitterId);
        console.log('  Splitter Name:', chunksData.file.splitterName);
        console.log('  Status:', chunksData.file.status);
        
        if (chunksData.file.loaderConfig) {
          console.log('  Loader Config Keys:', Object.keys(chunksData.file.loaderConfig));
          console.log('  Loader Config:', chunksData.file.loaderConfig);
        }
        
        if (chunksData.file.splitterConfig) {
          console.log('  Splitter Config:', chunksData.file.splitterConfig);
        }
      }
    }
    
    // Step 3: Check if there are any store-level settings for document display
    console.log('\n📊 Step 3: Checking Document Display Settings...');
    
    // Try to get store details via different endpoint
    const storeDetailResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/${storeId}`, {
      headers: { 'Authorization': `Bearer ${FLOWISE_API_KEY}` }
    });
    
    if (storeDetailResponse.ok) {
      try {
        const storeDetails = await storeDetailResponse.json();
        console.log('🏪 Store Detail Response:', Object.keys(storeDetails));
        
        // Look for settings related to document display or loader behavior
        const relevantKeys = Object.keys(storeDetails).filter(key => 
          key.toLowerCase().includes('display') ||
          key.toLowerCase().includes('show') ||
          key.toLowerCase().includes('visible') ||
          key.toLowerCase().includes('separate') ||
          key.toLowerCase().includes('individual') ||
          key.toLowerCase().includes('template') ||
          key.toLowerCase().includes('mode')
        );
        
        if (relevantKeys.length > 0) {
          console.log('🔍 Potentially relevant settings:', relevantKeys);
          relevantKeys.forEach(key => {
            console.log(`  ${key}:`, storeDetails[key]);
          });
        }
      } catch (e) {
        console.log('❌ Store details response not JSON');
      }
    } else {
      console.log('❌ Could not get store details:', storeDetailResponse.status);
    }
    
    // Step 4: Compare with a working store that shows individual documents
    console.log('\n🔄 Step 4: Comparing with Other Stores...');
    
    if (storesResponse.ok) {
      const stores = await storesResponse.json();
      
      // Find stores that have individual loaders showing
      const storesWithLoaders = stores.filter(store => 
        store.loaders && store.loaders.length > 0 && store.totalChunks > 0
      );
      
      console.log(`📊 Found ${storesWithLoaders.length} stores with active loaders`);
      
      if (storesWithLoaders.length > 0) {
        const exampleStore = storesWithLoaders[0];
        console.log('📋 Example working store:');
        console.log('  Name:', exampleStore.name);
        console.log('  Total Chunks:', exampleStore.totalChunks);
        console.log('  Loaders Count:', exampleStore.loaders.length);
        
        // Check if there are any configuration differences
        const targetKeys = Object.keys(stores.find(s => s.id === storeId) || {});
        const exampleKeys = Object.keys(exampleStore);
        
        const uniqueToExample = exampleKeys.filter(key => !targetKeys.includes(key));
        const uniqueToTarget = targetKeys.filter(key => !exampleKeys.includes(key));
        
        if (uniqueToExample.length > 0) {
          console.log('🔍 Config keys only in working store:', uniqueToExample);
        }
        if (uniqueToTarget.length > 0) {
          console.log('🔍 Config keys only in target store:', uniqueToTarget);
        }
      }
    }
    
    // Step 5: Check for template-specific settings
    console.log('\n📝 Step 5: Checking Template-Specific Settings...');
    
    // Look for any API endpoints related to template configuration
    const templateEndpoints = [
      `/api/v1/document-store/template/${storeId}`,
      `/api/v1/document-store/config/${storeId}`,
      `/api/v1/document-store/settings/${storeId}`,
      `/api/v1/document-store/${storeId}/config`,
      `/api/v1/document-store/${storeId}/settings`
    ];
    
    for (const endpoint of templateEndpoints) {
      try {
        const response = await fetch(`${FLOWISE_URL}${endpoint}`, {
          headers: { 'Authorization': `Bearer ${FLOWISE_API_KEY}` }
        });
        
        if (response.ok) {
          const data = await response.json();
          console.log(`✅ ${endpoint}:`, Object.keys(data));
          
          // Look for relevant settings
          const settingsKeys = Object.keys(data).filter(key =>
            key.toLowerCase().includes('separate') ||
            key.toLowerCase().includes('individual') ||
            key.toLowerCase().includes('display') ||
            key.toLowerCase().includes('template')
          );
          
          if (settingsKeys.length > 0) {
            console.log('🎯 Relevant settings found:', settingsKeys);
            settingsKeys.forEach(key => {
              console.log(`  ${key}:`, data[key]);
            });
          }
        }
      } catch (e) {
        // Endpoint doesn't exist, continue
      }
    }
    
  } catch (error) {
    console.error('\n❌ Investigation failed:', error.message);
  }
}

investigateDocStoreConfig()
  .then(() => {
    console.log('\n✅ Document store configuration investigation complete!');
    console.log('💡 Look for settings related to:');
    console.log('   - Individual document display');
    console.log('   - Template mode vs individual mode');
    console.log('   - Separate loader creation');
    console.log('   - Document visibility settings');
  })
  .catch(console.error);
