import fetch from 'node-fetch';
import FormData from 'form-data';
import dotenv from 'dotenv';

dotenv.config();

const FLOWISE_URL = process.env.FLOWISE_URL || 'https://flowise-l8hx.onrender.com';
const FLOWISE_API_KEY = process.env.FLOWISE_API_KEY;

async function checkLoaderType() {
  console.log('🔍 CHECKING LOADER TYPE AND TESTING WITH DIFFERENT FILE TYPES');
  console.log('=' .repeat(70));
  
  const storeId = '977a0660-2843-4ea0-bcd0-37e3194ceb1f';
  const loaderId = '79c75af1-ab5a-4894-b219-d1a019e3959f';
  
  try {
    // Test 1: Try uploading a simple text file
    console.log('\n📝 Test 1: Upload Simple Text File...');
    
    const textContent = Buffer.from('This is a test contract document. It contains important contract information for testing purposes.');
    
    const formData = new FormData();
    formData.append('files', textContent, {
      filename: 'test-contract.txt',
      contentType: 'text/plain'
    });
    formData.append('docId', loaderId);
    formData.append('splitter', JSON.stringify({ config: { chunkSize: 1000 } }));
    formData.append('metadata', JSON.stringify({ test: 'text-file-test' }));
    formData.append('replaceExisting', 'true');
    formData.append('createNewDocStore', 'false');
    
    const textUploadResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/upsert/${storeId}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${FLOWISE_API_KEY}`,
        ...formData.getHeaders()
      },
      body: formData
    });
    
    if (textUploadResponse.ok) {
      const textResult = await textUploadResponse.json();
      console.log('✅ Text upload result:', textResult);
      
      // Check if chunks were created
      const chunksResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/chunks/${storeId}/${loaderId}/1`, {
        headers: { 'Authorization': `Bearer ${FLOWISE_API_KEY}` }
      });
      
      if (chunksResponse.ok) {
        const chunksData = await chunksResponse.json();
        console.log('📄 Chunks after text upload:', {
          chunkCount: chunksData.chunkCount || chunksData.chunks?.length || 0,
          file: chunksData.file,
          hasContent: chunksData.chunks && chunksData.chunks.length > 0
        });
        
        if (chunksData.chunks && chunksData.chunks.length > 0) {
          console.log('📝 Sample chunk content:', chunksData.chunks[0].pageContent?.substring(0, 100));
        }
      }
    } else {
      const errorText = await textUploadResponse.text();
      console.log('❌ Text upload failed:', errorText);
    }
    
    // Test 2: Check what file types this loader supports
    console.log('\n🔧 Test 2: Analyzing Loader Configuration...');
    
    // Try to get more info about the loader by checking the store configuration
    const storesResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/store`, {
      headers: { 'Authorization': `Bearer ${FLOWISE_API_KEY}` }
    });
    
    if (storesResponse.ok) {
      const stores = await storesResponse.json();
      const targetStore = stores.find(s => s.id === storeId);
      
      if (targetStore) {
        console.log('📋 Store info:', {
          name: targetStore.name,
          description: targetStore.description,
          // Look for any configuration hints
          hasConfig: !!targetStore.config,
          keys: Object.keys(targetStore)
        });
      }
    }
    
    // Test 3: Try a very simple PDF
    console.log('\n📄 Test 3: Upload Minimal PDF...');
    
    const minimalPdf = Buffer.from(`%PDF-1.4
1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj
2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj
3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents 4 0 R>>endobj
4 0 obj<</Length 44>>stream
BT /F1 12 Tf 100 700 Td (Contract Document Test) Tj ET
endstream endobj
xref
0 5
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000206 00000 n 
trailer<</Size 5/Root 1 0 R>>startxref 300 %%EOF`);

    const pdfFormData = new FormData();
    pdfFormData.append('files', minimalPdf, {
      filename: 'test-contract.pdf',
      contentType: 'application/pdf'
    });
    pdfFormData.append('docId', loaderId);
    pdfFormData.append('splitter', JSON.stringify({ config: { chunkSize: 1000 } }));
    pdfFormData.append('metadata', JSON.stringify({ test: 'pdf-file-test' }));
    pdfFormData.append('replaceExisting', 'true');
    pdfFormData.append('createNewDocStore', 'false');
    
    const pdfUploadResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/upsert/${storeId}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${FLOWISE_API_KEY}`,
        ...pdfFormData.getHeaders()
      },
      body: pdfFormData
    });
    
    if (pdfUploadResponse.ok) {
      const pdfResult = await pdfUploadResponse.json();
      console.log('✅ PDF upload result:', pdfResult);
      
      // Check if chunks were created for PDF
      setTimeout(async () => {
        const chunksResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/chunks/${storeId}/${loaderId}/1`, {
          headers: { 'Authorization': `Bearer ${FLOWISE_API_KEY}` }
        });
        
        if (chunksResponse.ok) {
          const chunksData = await chunksResponse.json();
          console.log('📄 Chunks after PDF upload:', {
            chunkCount: chunksData.chunkCount || chunksData.chunks?.length || 0,
            file: chunksData.file,
            hasContent: chunksData.chunks && chunksData.chunks.length > 0
          });
          
          if (chunksData.chunks && chunksData.chunks.length > 0) {
            console.log('📝 Sample PDF chunk content:', chunksData.chunks[0].pageContent?.substring(0, 100));
          }
        }
      }, 2000); // Wait 2 seconds for processing
      
    } else {
      const errorText = await pdfUploadResponse.text();
      console.log('❌ PDF upload failed:', errorText);
    }
    
  } catch (error) {
    console.error('\n❌ Loader type check failed:', error.message);
  }
}

checkLoaderType()
  .then(() => {
    console.log('\n✅ Loader type check complete!');
    console.log('💡 If text files work but PDFs don\'t, the loader is configured for text, not PDF.');
  })
  .catch(console.error);
