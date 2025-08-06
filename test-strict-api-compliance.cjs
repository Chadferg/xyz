const fetch = require('node-fetch');
const FormData = require('form-data');
const fs = require('fs');
require('dotenv').config();

async function testStrictAPICompliance() {
  console.log('🔍 Testing strict Flowise API compliance...');
  
  const FLOWISE_URL = process.env.FLOWISE_URL || 'https://flowise-l8hx.onrender.com';
  const FLOWISE_API_KEY = process.env.FLOWISE_API_KEY;
  const storeId = '977a0660-2843-4ea0-bcd0-37e3194ceb1f';
  
  console.log('🌐 Flowise URL:', FLOWISE_URL);
  console.log('🔑 API Key available:', !!FLOWISE_API_KEY);
  console.log('🏪 Store ID:', storeId);
  
  try {
    // Test: Multipart Form Data Approach (with file) - Following Official API Exactly
    console.log('\n📋 Test: Multipart Form Data Approach (Official API Specification)');
    
    const docId = `doc_${Date.now()}_${Math.random().toString(16).substr(2, 8)}`;
    console.log('🆔 Generated docId:', docId);
    
    const formData = new FormData();
    
    // Add file (required for file uploads)
    const fileBuffer = fs.readFileSync('Accordion & pages.pdf');
    formData.append('files', fileBuffer, {
      filename: 'Accordion & pages.pdf',
      contentType: 'application/pdf'
    });
    
    // Add all parameters exactly as per official API documentation
    formData.append('docId', docId);
    
    // Metadata as JSON string
    formData.append('metadata', JSON.stringify({
      title: "STRICT API COMPLIANCE TEST",
      description: "Testing with official Flowise API specification",
      source: "api_compliance_test",
      type: "validation",
      pagePrefix: "00435",
      originalFileName: "Accordion & pages.pdf",
      uploadedAt: new Date().toISOString(),
      securityLevel: "high",
      disciplineStore: storeId
    }));
    
    // Boolean flags as strings
    formData.append('replaceExisting', 'true');
    formData.append('createNewDocStore', 'false');
    
    // All configuration objects as JSON strings (as per API spec)
    formData.append('loader', JSON.stringify({
      name: "pdfFile",
      config: {
        splitPages: true,
        legacy: false
      }
    }));
    
    formData.append('splitter', JSON.stringify({
      name: "recursiveCharacterTextSplitter",
      config: {
        chunkSize: 2000,
        chunkOverlap: 200
      }
    }));
    
    formData.append('embedding', JSON.stringify({
      name: "openAIEmbeddings",
      config: {}
    }));
    
    formData.append('vectorStore', JSON.stringify({
      name: "supabase",
      config: {}
    }));
    
    formData.append('recordManager', JSON.stringify({
      name: "postgresRecordManager",
      config: {}
    }));
    
    console.log('📤 Multipart Form Data prepared with ALL official API parameters');
    console.log('📋 Parameters included:');
    console.log('  - files: PDF file buffer');
    console.log('  - docId:', docId);
    console.log('  - metadata: JSON string with comprehensive metadata');
    console.log('  - replaceExisting: true');
    console.log('  - createNewDocStore: false');
    console.log('  - loader: pdfFile configuration');
    console.log('  - splitter: recursiveCharacterTextSplitter configuration');
    console.log('  - embedding: openAIEmbeddings configuration');
    console.log('  - vectorStore: supabase configuration');
    console.log('  - recordManager: postgresRecordManager configuration');
    
    const response = await fetch(`${FLOWISE_URL}/api/v1/document-store/upsert/${storeId}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${FLOWISE_API_KEY}`,
        ...formData.getHeaders()
      },
      body: formData
    });
    
    console.log('\n📥 Response Status:', response.status, response.statusText);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.log('❌ Error Response:', errorText);
      
      // Try to parse as JSON for better error details
      try {
        const errorJson = JSON.parse(errorText);
        console.log('📋 Parsed Error Details:', JSON.stringify(errorJson, null, 2));
      } catch (e) {
        console.log('📋 Raw Error Text:', errorText);
      }
    } else {
      const result = await response.json();
      console.log('✅ Success Response:', JSON.stringify(result, null, 2));
      
      // Check if we got the expected response structure
      if (result.numAdded !== undefined) {
        console.log('🎯 API Response Structure Matches Official Documentation!');
        console.log(`📊 Results: Added: ${result.numAdded}, Updated: ${result.numUpdated}, Deleted: ${result.numDeleted}, Skipped: ${result.numSkipped}`);
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('📋 Stack:', error.stack);
  }
}

testStrictAPICompliance();
