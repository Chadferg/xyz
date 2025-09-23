#!/usr/bin/env node

/**
 * Debug script to test Flowise API endpoints and see what's being returned
 */

import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../.env') });

async function debugFlowiseAPI() {
  console.log('🔍 Debugging Flowise API Endpoints...\n');

  const flowiseBaseUrl = process.env.FLOWISE_URL;
  const flowiseApiKey = process.env.FLOWISE_API_KEY;

  console.log(`🌐 Flowise URL: ${flowiseBaseUrl}`);
  console.log(`🔑 API Key: ${flowiseApiKey ? 'Set' : 'Not set'}\n`);

  if (!flowiseBaseUrl || !flowiseApiKey) {
    console.error('❌ Missing Flowise configuration');
    process.exit(1);
  }

  // Test the main document stores endpoint first
  console.log('📡 Testing main document stores endpoint...');
  try {
    const response = await fetch(`${flowiseBaseUrl}/api/v1/document-store/store`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${flowiseApiKey}`,
        'Accept': '*/*'
      }
    });

    console.log(`   Status: ${response.status}`);
    console.log(`   Headers: ${JSON.stringify(Object.fromEntries(response.headers), null, 2)}`);

    if (response.ok) {
      const stores = await response.json();
      console.log(`   ✅ Success: Found ${stores.length} stores`);
      
      if (stores.length > 0) {
        const testStore = stores[0];
        console.log(`   📋 Testing with first store: ${testStore.name} (${testStore.id})\n`);
        
        // Test individual store endpoint
        console.log('📡 Testing individual store endpoint...');
        const storeResponse = await fetch(`${flowiseBaseUrl}/api/v1/document-store/${testStore.id}`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${flowiseApiKey}`,
            'Accept': '*/*'
          }
        });

        console.log(`   Status: ${storeResponse.status}`);
        console.log(`   Headers: ${JSON.stringify(Object.fromEntries(storeResponse.headers), null, 2)}`);

        if (storeResponse.ok) {
          const storeData = await storeResponse.json();
          console.log(`   ✅ Success: Store data retrieved`);
          console.log(`   📄 Store structure:`, JSON.stringify(storeData, null, 2));
        } else {
          const errorText = await storeResponse.text();
          console.log(`   ❌ Error: ${storeResponse.status}`);
          console.log(`   📄 Response body (first 500 chars):`, errorText.substring(0, 500));
        }
      }
    } else {
      const errorText = await response.text();
      console.log(`   ❌ Error: ${response.status}`);
      console.log(`   📄 Response body (first 500 chars):`, errorText.substring(0, 500));
    }
  } catch (error) {
    console.error(`   ❌ Network error:`, error.message);
  }

  // Test alternative endpoints
  console.log('\n📡 Testing alternative endpoints...');
  
  const alternativeEndpoints = [
    '/api/v1/document-store',
    '/api/v1/document-stores',
    '/api/v1/documentstore',
    '/api/v1/stores'
  ];

  for (const endpoint of alternativeEndpoints) {
    try {
      console.log(`   Testing: ${flowiseBaseUrl}${endpoint}`);
      const response = await fetch(`${flowiseBaseUrl}${endpoint}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${flowiseApiKey}`,
          'Accept': '*/*'
        }
      });
      
      console.log(`     Status: ${response.status}`);
      if (response.ok) {
        const data = await response.json();
        console.log(`     ✅ Success: ${Array.isArray(data) ? data.length + ' items' : 'Object returned'}`);
      }
    } catch (error) {
      console.log(`     ❌ Error: ${error.message}`);
    }
  }

  console.log('\n✨ Debug complete!');
}

// Run the script
debugFlowiseAPI().catch(console.error);
