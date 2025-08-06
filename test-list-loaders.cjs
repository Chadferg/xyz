const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

async function listDocumentLoaders() {
  try {
    console.log('🔍 Fetching document loaders for 00435 store...');
    
    // Use Flowise API to get document store details
    const FLOWISE_URL = process.env.FLOWISE_URL || 'https://flowise-l8hx.onrender.com';
    const FLOWISE_API_KEY = process.env.FLOWISE_API_KEY;
    const storeId = '977a0660-2843-4ea0-bcd0-37e3194ceb1f';
    
    console.log('🌐 Flowise URL:', FLOWISE_URL);
    console.log('🔑 API Key available:', !!FLOWISE_API_KEY);
    console.log('🏪 Store ID:', storeId);
    
    // Try to get all document stores first
    console.log('\n📋 Fetching all document stores...');
    const storesResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/store`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${FLOWISE_API_KEY}`,
        'Accept': 'application/json'
      }
    });
    
    if (!storesResponse.ok) {
      console.log('❌ Stores API error:', storesResponse.status, storesResponse.statusText);
      const errorText = await storesResponse.text();
      console.log('Error response:', errorText.substring(0, 200));
    } else {
      const stores = await storesResponse.json();
      console.log('✅ Found', stores.length, 'document stores');
      
      // Find our specific store
      const ourStore = stores.find(store => store.id === storeId);
      if (ourStore) {
        console.log('\n🎯 Found our store:', ourStore.name);
        console.log('📊 Store details:', {
          id: ourStore.id,
          name: ourStore.name,
          description: ourStore.description,
          status: ourStore.status,
          loaders: ourStore.loaders ? ourStore.loaders.length : 'N/A'
        });
        
        if (ourStore.loaders && ourStore.loaders.length > 0) {
          console.log('\n📄 Document loaders in this store:');
          ourStore.loaders.forEach((loader, index) => {
            console.log(`  ${index + 1}. ${loader.loaderId || loader.id}`);
            console.log(`     Name: ${loader.loaderName || loader.name || 'Unknown'}`);
            console.log(`     Source: ${loader.source || 'Unknown'}`);
            console.log(`     Status: ${loader.status || 'Unknown'}`);
            console.log('');
          });
        } else {
          console.log('\n📄 No loaders found in store details');
        }
      } else {
        console.log('❌ Our store not found in the list');
      }
    }
    
    // Try alternative endpoint to get loaders directly
    console.log('\n🔄 Trying alternative loader endpoint...');
    const loadersResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/${storeId}/loaders`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${FLOWISE_API_KEY}`,
        'Accept': 'application/json'
      }
    });
    
    if (!loadersResponse.ok) {
      console.log('❌ Loaders API error:', loadersResponse.status, loadersResponse.statusText);
    } else {
      const loaders = await loadersResponse.json();
      console.log('✅ Direct loaders response:', loaders);
    }
    
    // Also check our local database for any stored loader information
    console.log('\n💾 Checking local database for loader information...');
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_KEY
    );
    
    const { data: localDocs, error } = await supabase
      .from('a_0900_doccontrol_documents')
      .select('*')
      .eq('flowise_store_id', storeId)
      .order('created_at', { ascending: false });
    
    if (error) {
      console.log('❌ Database error:', error.message);
    } else {
      console.log('📊 Found', localDocs.length, 'documents in local database for this store');
      if (localDocs.length > 0) {
        console.log('\n📄 Recent documents:');
        localDocs.slice(0, 5).forEach((doc, index) => {
          console.log(`  ${index + 1}. ${doc.file_name}`);
          console.log(`     ID: ${doc.id}`);
          console.log(`     Flowise Doc ID: ${doc.flowise_doc_id || 'None'}`);
          console.log(`     Status: ${doc.flowise_status || 'Unknown'}`);
          console.log(`     Created: ${doc.created_at}`);
          console.log('');
        });
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

listDocumentLoaders();
