import fetch from 'node-fetch';
import FormData from 'form-data';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

const FLOWISE_URL = process.env.FLOWISE_URL || 'https://flowise-l8hx.onrender.com';
const FLOWISE_API_KEY = process.env.FLOWISE_API_KEY;

async function testRealPdfContent() {
  console.log('📄 TESTING WITH SUBSTANTIAL PDF CONTENT');
  console.log('=' .repeat(60));
  
  const storeId = '977a0660-2843-4ea0-bcd0-37e3194ceb1f';
  const loaderId = '79c75af1-ab5a-4894-b219-d1a019e3959f';
  
  try {
    // Test 1: Create a more substantial PDF with real content
    console.log('\n📝 Test 1: Upload PDF with Substantial Content...');
    
    const substantialPdf = Buffer.from(`%PDF-1.4
1 0 obj
<<
/Type /Catalog
/Pages 2 0 R
>>
endobj
2 0 obj
<<
/Type /Pages
/Kids [3 0 R]
/Count 1
>>
endobj
3 0 obj
<<
/Type /Page
/Parent 2 0 R
/MediaBox [0 0 612 792]
/Contents 4 0 R
/Resources <<
/Font <<
/F1 5 0 R
>>
>>
>>
endobj
4 0 obj
<<
/Length 800
>>
stream
BT
/F1 12 Tf
50 750 Td
(CONTRACT AGREEMENT) Tj
0 -30 Td
(This contract agreement is entered into between the parties for the purpose of) Tj
0 -15 Td
(establishing terms and conditions for the delivery of services and products.) Tj
0 -30 Td
(SECTION 1: SCOPE OF WORK) Tj
0 -15 Td
(The contractor shall provide engineering services including but not limited to:) Tj
0 -15 Td
(- Design and development of mechanical systems) Tj
0 -15 Td
(- Quality assurance and testing procedures) Tj
0 -15 Td
(- Documentation and reporting requirements) Tj
0 -30 Td
(SECTION 2: PAYMENT TERMS) Tj
0 -15 Td
(Payment shall be made within thirty days of invoice receipt.) Tj
0 -15 Td
(All work must be completed to industry standards and specifications.) Tj
0 -30 Td
(SECTION 3: DELIVERABLES) Tj
0 -15 Td
(The following deliverables are required under this contract:) Tj
0 -15 Td
(1. Technical specifications document) Tj
0 -15 Td
(2. Implementation timeline and milestones) Tj
0 -15 Td
(3. Quality control procedures and testing protocols) Tj
0 -15 Td
(4. Final project documentation and handover materials) Tj
0 -30 Td
(This contract contains sufficient text content for proper chunking and embedding.) Tj
ET
endstream
endobj
5 0 obj
<<
/Type /Font
/Subtype /Type1
/BaseFont /Helvetica
>>
endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000273 00000 n 
0000001125 00000 n 
trailer
<<
/Size 6
/Root 1 0 R
>>
startxref
1200
%%EOF`);

    const formData = new FormData();
    formData.append('files', substantialPdf, {
      filename: 'contract-agreement-detailed.pdf',
      contentType: 'application/pdf'
    });
    formData.append('docId', loaderId);
    formData.append('splitter', JSON.stringify({ config: { chunkSize: 500 } })); // Smaller chunks for testing
    formData.append('metadata', JSON.stringify({ 
      test: 'substantial-pdf-content',
      document_type: 'contract',
      content_length: 'substantial'
    }));
    formData.append('replaceExisting', 'true');
    formData.append('createNewDocStore', 'false');
    
    console.log('📤 Uploading substantial PDF...');
    const uploadResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/upsert/${storeId}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${FLOWISE_API_KEY}`,
        ...formData.getHeaders()
      },
      body: formData
    });
    
    if (uploadResponse.ok) {
      const result = await uploadResponse.json();
      console.log('✅ Upload result:', result);
      
      // Wait a bit for processing
      console.log('⏳ Waiting 5 seconds for processing...');
      await new Promise(resolve => setTimeout(resolve, 5000));
      
      // Check chunks
      const chunksResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/chunks/${storeId}/${loaderId}/1`, {
        headers: { 'Authorization': `Bearer ${FLOWISE_API_KEY}` }
      });
      
      if (chunksResponse.ok) {
        const chunksData = await chunksResponse.json();
        console.log('📄 Processing result:', {
          totalChunks: chunksData.totalChunks || chunksData.chunks?.length || 0,
          totalChars: chunksData.totalChars || 0,
          fileName: chunksData.file?.files?.[0]?.name || 'unknown',
          status: chunksData.file?.status
        });
        
        if (chunksData.chunks && chunksData.chunks.length > 0) {
          console.log('✅ SUCCESS! Chunks created:');
          chunksData.chunks.forEach((chunk, index) => {
            console.log(`  Chunk ${index + 1}: ${chunk.pageContent?.substring(0, 100)}...`);
          });
        } else {
          console.log('❌ Still no chunks created');
        }
      }
      
    } else {
      const errorText = await uploadResponse.text();
      console.log('❌ Upload failed:', errorText);
    }
    
    // Test 2: Try with the existing dummy PDF file if it exists
    console.log('\n📄 Test 2: Try with Existing Dummy PDF...');
    
    try {
      const dummyPdfPath = 'dummy-test-document.pdf';
      if (fs.existsSync(dummyPdfPath)) {
        console.log('📁 Found existing dummy PDF, uploading...');
        
        const dummyPdfContent = fs.readFileSync(dummyPdfPath);
        
        const dummyFormData = new FormData();
        dummyFormData.append('files', dummyPdfContent, {
          filename: 'dummy-test-document.pdf',
          contentType: 'application/pdf'
        });
        dummyFormData.append('docId', loaderId);
        dummyFormData.append('splitter', JSON.stringify({ config: { chunkSize: 1000 } }));
        dummyFormData.append('metadata', JSON.stringify({ 
          test: 'existing-dummy-pdf',
          source: 'file-system'
        }));
        dummyFormData.append('replaceExisting', 'true');
        dummyFormData.append('createNewDocStore', 'false');
        
        const dummyUploadResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/upsert/${storeId}`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${FLOWISE_API_KEY}`,
            ...dummyFormData.getHeaders()
          },
          body: dummyFormData
        });
        
        if (dummyUploadResponse.ok) {
          const dummyResult = await dummyUploadResponse.json();
          console.log('✅ Dummy PDF upload result:', dummyResult);
          
          // Wait and check
          await new Promise(resolve => setTimeout(resolve, 3000));
          
          const dummyChunksResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/chunks/${storeId}/${loaderId}/1`, {
            headers: { 'Authorization': `Bearer ${FLOWISE_API_KEY}` }
          });
          
          if (dummyChunksResponse.ok) {
            const dummyChunksData = await dummyChunksResponse.json();
            console.log('📄 Dummy PDF processing result:', {
              totalChunks: dummyChunksData.totalChunks || dummyChunksData.chunks?.length || 0,
              totalChars: dummyChunksData.totalChars || 0,
              hasContent: dummyChunksData.chunks && dummyChunksData.chunks.length > 0
            });
          }
        }
      } else {
        console.log('📁 No existing dummy PDF found');
      }
    } catch (error) {
      console.log('❌ Error with dummy PDF:', error.message);
    }
    
    // Test 3: Try vector search to see if anything is in the store
    console.log('\n🔍 Test 3: Vector Search Test...');
    
    const searchResponse = await fetch(`${FLOWISE_URL}/api/v1/document-store/vectorstore/query`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${FLOWISE_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        storeId: storeId,
        query: 'contract agreement terms'
      })
    });
    
    if (searchResponse.ok) {
      const searchData = await searchResponse.json();
      console.log('🔍 Vector search result:', {
        timeTaken: searchData.timeTaken,
        resultsCount: searchData.docs?.length || 0
      });
      
      if (searchData.docs && searchData.docs.length > 0) {
        console.log('✅ Found documents in vector store!');
        searchData.docs.forEach((doc, index) => {
          console.log(`  Result ${index + 1}: ${doc.pageContent?.substring(0, 100)}...`);
        });
      } else {
        console.log('❌ Vector store appears to be empty');
      }
    } else {
      const searchError = await searchResponse.text();
      console.log('❌ Vector search failed:', searchError);
    }
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
  }
}

testRealPdfContent()
  .then(() => {
    console.log('\n✅ PDF content test complete!');
    console.log('💡 If substantial content still produces 0 chunks, the issue is in Flowise configuration.');
  })
  .catch(console.error);
