import fetch from 'node-fetch';
import FormData from 'form-data';
import dotenv from 'dotenv';

dotenv.config();

const FLOWISE_URL = process.env.FLOWISE_URL || 'https://flowise-l8hx.onrender.com';
const FLOWISE_API_KEY = process.env.FLOWISE_API_KEY;

async function investigateFlowiseAPI() {
  console.log('🔍 INVESTIGATING FLOWISE API BEHAVIOR');
  console.log('=' .repeat(60));
  
  const storeId = '977a0660-2843-4ea0-bcd0-37e3194ceb1f';
  
  try {
    // Test 1: Try to create a completely new document store to see if that works
    console.log('\n📤 Test 1: Attempting to Create New Document Store...');
    
    const newStoreData = {
      name: `Test Store ${Date.now()}`,
      description: 'Testing new store creation',
      status: 'EMPTY'
    };
    
    const createStoreResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/store`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${FLOWISE_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(newStoreData)
    });
    
    console.log(`📡 Create store response: ${createStoreResponse.status}`);
    
    if (createStoreResponse.ok) {
      const newStore = await createStoreResponse.json();
      console.log('✅ New store created:', newStore.id);
      
      // Try uploading to the new store
      console.log('\n📤 Testing upload to new store...');
      
      const testPdf = Buffer.from(`%PDF-1.4
1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj
2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj
3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents 4 0 R>>endobj
4 0 obj<</Length 44>>stream
BT /F1 12 Tf 100 700 Td (Test Document) Tj ET
endstream endobj
xref 0 5
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000273 00000 n 
trailer<</Size 5/Root 1 0 R>>
startxref 317
%%EOF`);
      
      const formData = new FormData();
      formData.append('files', testPdf, {
        filename: 'test-new-store.pdf',
        contentType: 'application/pdf'
      });
      
      // Don't provide docId to see if Flowise auto-creates
      formData.append('splitter', JSON.stringify({ config: { chunkSize: 1000 } }));
      formData.append('metadata', JSON.stringify({ test: 'new-store-upload' }));
      formData.append('replaceExisting', 'false');
      formData.append('createNewDocStore', 'false');
      
      const uploadToNewResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/upsert/${newStore.id}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${FLOWISE_API_KEY}`,
          ...formData.getHeaders()
        },
        body: formData
      });
      
      console.log(`📡 Upload to new store response: ${uploadToNewResponse.status}`);
      
      if (uploadToNewResponse.ok) {
        const uploadResult = await uploadToNewResponse.json();
        console.log('✅ Upload to new store successful:', uploadResult);
      } else {
        const uploadError = await uploadToNewResponse.text();
        console.log('❌ Upload to new store failed:', uploadError);
      }
      
    } else {
      const createError = await createStoreResponse.text();
      console.log('❌ Create store failed:', createError);
    }
    
    // Test 2: Check if the issue is with the specific store we're using
    console.log('\n🔍 Test 2: Investigating Current Store Configuration...');
    
    const storeDetailResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/store/${storeId}`, {
      headers: { 'Authorization': `Bearer ${FLOWISE_API_KEY}` }
    });
    
    if (storeDetailResponse.ok) {
      const storeDetails = await storeDetailResponse.json();
      console.log('📋 Store details:');
      console.log('  ID:', storeDetails.id);
      console.log('  Name:', storeDetails.name);
      console.log('  Status:', storeDetails.status);
      console.log('  Vector Store Config:', !!storeDetails.vectorStoreConfig);
      console.log('  Embedding Config:', !!storeDetails.embeddingConfig);
      console.log('  Record Manager Config:', !!storeDetails.recordManagerConfig);
      
      if (storeDetails.vectorStoreConfig) {
        console.log('  Vector Store Type:', JSON.parse(storeDetails.vectorStoreConfig || '{}'));
      }
      if (storeDetails.embeddingConfig) {
        console.log('  Embedding Type:', JSON.parse(storeDetails.embeddingConfig || '{}'));
      }
    }
    
    // Test 3: Try uploading with createNewDocStore = true
    console.log('\n📤 Test 3: Upload with createNewDocStore = true...');
    
    const testPdf2 = Buffer.from(`%PDF-1.4
1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj
2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj
3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents 4 0 R>>endobj
4 0 obj<</Length 55>>stream
BT /F1 12 Tf 100 700 Td (Create New Doc Store Test) Tj ET
endstream endobj
xref 0 5
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000273 00000 n 
trailer<</Size 5/Root 1 0 R>>
startxref 328
%%EOF`);
    
    const formData2 = new FormData();
    formData2.append('files', testPdf2, {
      filename: 'test-create-new.pdf',
      contentType: 'application/pdf'
    });
    
    formData2.append('splitter', JSON.stringify({ config: { chunkSize: 1000 } }));
    formData2.append('metadata', JSON.stringify({ test: 'create-new-doc-store' }));
    formData2.append('replaceExisting', 'false');
    formData2.append('createNewDocStore', 'true');
    formData2.append('docStore', JSON.stringify({
      name: `Auto Created Store ${Date.now()}`,
      description: 'Auto-created via API'
    }));
    
    const createNewResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/upsert/${storeId}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${FLOWISE_API_KEY}`,
        ...formData2.getHeaders()
      },
      body: formData2
    });
    
    console.log(`📡 Create new doc store response: ${createNewResponse.status}`);
    
    if (createNewResponse.ok) {
      const createNewResult = await createNewResponse.json();
      console.log('✅ Create new doc store successful:', createNewResult);
    } else {
      const createNewError = await createNewResponse.text();
      console.log('❌ Create new doc store failed:', createNewError);
    }
    
    // Test 4: Check if we can delete and recreate loaders
    console.log('\n🗑️ Test 4: Attempting to Delete Existing Loader...');
    
    const deleteResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/loader/${storeId}/79c75af1-ab5a-4894-b219-d1a019e3959f`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${FLOWISE_API_KEY}` }
    });
    
    console.log(`📡 Delete loader response: ${deleteResponse.status}`);
    
    if (deleteResponse.ok) {
      console.log('✅ Loader deleted successfully');
      
      // Now try uploading again
      console.log('\n📤 Retrying upload after loader deletion...');
      
      const retryFormData = new FormData();
      retryFormData.append('files', testPdf2, {
        filename: 'test-after-delete.pdf',
        contentType: 'application/pdf'
      });
      
      retryFormData.append('docId', '79c75af1-ab5a-4894-b219-d1a019e3959f');
      retryFormData.append('splitter', JSON.stringify({ config: { chunkSize: 1000 } }));
      retryFormData.append('metadata', JSON.stringify({ test: 'after-delete' }));
      retryFormData.append('replaceExisting', 'true');
      retryFormData.append('createNewDocStore', 'false');
      
      const retryResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/upsert/${storeId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${FLOWISE_API_KEY}`,
          ...retryFormData.getHeaders()
        },
        body: retryFormData
      });
      
      console.log(`📡 Retry upload response: ${retryResponse.status}`);
      
      if (retryResponse.ok) {
        const retryResult = await retryResponse.json();
        console.log('✅ Retry upload successful:', retryResult);
      } else {
        const retryError = await retryResponse.text();
        console.log('❌ Retry upload failed:', retryError);
      }
      
    } else {
      const deleteError = await deleteResponse.text();
      console.log('❌ Delete loader failed:', deleteError);
    }
    
  } catch (error) {
    console.error('\n❌ Investigation failed:', error.message);
  }
}

investigateFlowiseAPI()
  .then(() => {
    console.log('\n✅ Flowise API investigation complete!');
    console.log('💡 This helps understand the actual API behavior and limitations.');
  })
  .catch(console.error);
