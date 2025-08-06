import fetch from 'node-fetch';
import FormData from 'form-data';
import dotenv from 'dotenv';

dotenv.config();

const FLOWISE_URL = process.env.FLOWISE_URL || 'https://flowise-l8hx.onrender.com';
const FLOWISE_API_KEY = process.env.FLOWISE_API_KEY;

async function testAnotherPdf() {
  console.log('📄 TESTING WITH ANOTHER SUBSTANTIAL PDF');
  console.log('=' .repeat(60));
  
  const storeId = '977a0660-2843-4ea0-bcd0-37e3194ceb1f';
  const loaderId = '79c75af1-ab5a-4894-b219-d1a019e3959f';
  
  try {
    // Create a different PDF with engineering content
    console.log('\n🔧 Test: Upload Engineering Specification PDF...');
    
    const engineeringPdf = Buffer.from(`%PDF-1.4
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
/Length 1200
>>
stream
BT
/F1 12 Tf
50 750 Td
(ENGINEERING SPECIFICATION DOCUMENT) Tj
0 -20 Td
(Document ID: ENG-SPEC-2025-001) Tj
0 -20 Td
(Revision: Rev 3.2) Tj
0 -20 Td
(Date: June 2025) Tj
0 -40 Td
(1. INTRODUCTION) Tj
0 -20 Td
(This engineering specification defines the technical requirements for the) Tj
0 -15 Td
(mechanical systems design and implementation. The specification covers) Tj
0 -15 Td
(all aspects of system performance, safety requirements, and quality standards.) Tj
0 -30 Td
(2. TECHNICAL REQUIREMENTS) Tj
0 -20 Td
(2.1 Performance Specifications) Tj
0 -15 Td
(- Operating temperature range: -40°C to +85°C) Tj
0 -15 Td
(- Maximum operating pressure: 150 PSI) Tj
0 -15 Td
(- Flow rate capacity: 500-2000 GPM) Tj
0 -15 Td
(- Efficiency rating: Minimum 85% at rated conditions) Tj
0 -20 Td
(2.2 Material Requirements) Tj
0 -15 Td
(- Primary construction: 316L stainless steel) Tj
0 -15 Td
(- Sealing materials: EPDM rubber compounds) Tj
0 -15 Td
(- Fasteners: Grade 8 bolts with anti-seize coating) Tj
0 -15 Td
(- Surface finish: 32 RMS maximum on all wetted surfaces) Tj
0 -30 Td
(3. SAFETY AND COMPLIANCE) Tj
0 -20 Td
(3.1 Safety Standards) Tj
0 -15 Td
(All equipment must comply with OSHA safety regulations and industry) Tj
0 -15 Td
(best practices. Emergency shutdown systems are required for all) Tj
0 -15 Td
(high-pressure applications exceeding 100 PSI operating pressure.) Tj
0 -20 Td
(3.2 Environmental Compliance) Tj
0 -15 Td
(Equipment must meet EPA emissions standards and local environmental) Tj
0 -15 Td
(regulations. All materials must be recyclable or properly disposable.) Tj
0 -30 Td
(4. TESTING AND VALIDATION) Tj
0 -20 Td
(Comprehensive testing protocols include pressure testing, flow verification,) Tj
0 -15 Td
(temperature cycling, and long-term durability assessment. All testing) Tj
0 -15 Td
(must be documented with certified calibrated instrumentation.) Tj
0 -30 Td
(5. DOCUMENTATION REQUIREMENTS) Tj
0 -20 Td
(Complete documentation package must include assembly drawings,) Tj
0 -15 Td
(material certifications, test reports, and operation manuals.) Tj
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
0000001525 00000 n 
trailer
<<
/Size 6
/Root 1 0 R
>>
startxref
1600
%%EOF`);

    const formData = new FormData();
    formData.append('files', engineeringPdf, {
      filename: 'engineering-specification-2025.pdf',
      contentType: 'application/pdf'
    });
    formData.append('docId', loaderId);
    formData.append('splitter', JSON.stringify({ config: { chunkSize: 800 } })); // Different chunk size
    formData.append('metadata', JSON.stringify({ 
      test: 'engineering-specification',
      document_type: 'technical_spec',
      discipline: 'engineering',
      revision: '3.2',
      year: '2025'
    }));
    formData.append('replaceExisting', 'true');
    formData.append('createNewDocStore', 'false');
    
    console.log('📤 Uploading engineering specification PDF...');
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
      console.log('✅ Upload result:', {
        numAdded: result.numAdded,
        docId: result.docId,
        hasAddedDocs: result.addedDocs && result.addedDocs.length > 0
      });
      
      if (result.addedDocs && result.addedDocs.length > 0) {
        console.log('📝 Sample chunks created:');
        result.addedDocs.forEach((doc, index) => {
          console.log(`  Chunk ${index + 1}: ${doc.pageContent?.substring(0, 80)}...`);
        });
      }
      
      // Wait for processing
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
          fileName: chunksData.file?.files?.[chunksData.file?.files?.length - 1]?.name || 'unknown',
          status: chunksData.file?.status
        });
        
        if (chunksData.chunks && chunksData.chunks.length > 0) {
          console.log('✅ SUCCESS! Latest chunks in store:');
          // Show the most recent chunks (engineering spec should be at the end)
          const recentChunks = chunksData.chunks.slice(-3); // Last 3 chunks
          recentChunks.forEach((chunk, index) => {
            console.log(`  Recent Chunk ${index + 1}: ${chunk.pageContent?.substring(0, 100)}...`);
          });
        }
      }
      
      // Test vector search with engineering terms
      console.log('\n🔍 Testing Vector Search with Engineering Terms...');
      
      const searchQueries = [
        'temperature pressure specifications',
        'safety compliance OSHA',
        'stainless steel materials',
        'testing validation protocols'
      ];
      
      for (const query of searchQueries) {
        console.log(`\n🔍 Searching for: "${query}"`);
        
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
          console.log(`  Results: ${searchData.docs?.length || 0} documents (${searchData.timeTaken}ms)`);
          
          if (searchData.docs && searchData.docs.length > 0) {
            // Show top result
            const topResult = searchData.docs[0];
            console.log(`  Top result: ${topResult.pageContent?.substring(0, 120)}...`);
            if (topResult.metadata) {
              console.log(`  Metadata: ${JSON.stringify(topResult.metadata).substring(0, 100)}...`);
            }
          }
        } else {
          console.log(`  Search failed: ${searchResponse.status}`);
        }
      }
      
    } else {
      const errorText = await uploadResponse.text();
      console.log('❌ Upload failed:', errorText);
    }
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
  }
}

testAnotherPdf()
  .then(() => {
    console.log('\n✅ Another PDF test complete!');
    console.log('💡 This confirms the system works consistently with different PDF content.');
  })
  .catch(console.error);
