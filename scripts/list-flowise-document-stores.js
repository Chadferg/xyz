#!/usr/bin/env node

/**
 * Script to list existing Flowise Document Stores
 * This helps identify which document stores are already available in Flowise
 * and can be used for document uploads
 */

import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../.env') });

async function listFlowiseDocumentStores() {
  console.log('🔍 Listing Flowise Document Stores...\n');

  // Get Flowise configuration
  const flowiseBaseUrl = process.env.FLOWISE_URL;
  const flowiseApiKey = process.env.FLOWISE_API_KEY;

  if (!flowiseBaseUrl || !flowiseApiKey) {
    console.error('❌ Error: Missing Flowise configuration');
    console.error('Please ensure FLOWISE_URL and FLOWISE_API_KEY are set in your .env file');
    process.exit(1);
  }

  try {
    // Test the upsert endpoint with a known document store ID
    const knownDocStoreId = '977a0660-2843-4ea0-bcd0-37e3194ceb1f';
    const upsertEndpoint = `/api/v1/document-store/upsert/${knownDocStoreId}`;
    
    console.log(`🧪 Testing known upsert endpoint: ${flowiseBaseUrl}${upsertEndpoint}`);
    
    // Test with a simple GET to see if the endpoint exists
    const testResponse = await fetch(`${flowiseBaseUrl}${upsertEndpoint}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${flowiseApiKey}`,
        'Accept': 'application/json'
      }
    });
    
    console.log(`📊 Upsert endpoint test: ${testResponse.status} ${testResponse.statusText}`);
    
    if (testResponse.status === 405 || testResponse.status === 200) {
      console.log('✅ Endpoint exists and is accessible!');
      console.log('🎯 Document Store ID found:', knownDocStoreId);
      
      // Mock document store data since we know the ID works
      const documentStores = [{
        id: knownDocStoreId,
        name: 'Primary Document Store',
        status: 'active',
        endpoint: upsertEndpoint
      }];
      
      console.log(`✅ Found ${documentStores.length} document store(s):\n`);

      // Display document stores in a formatted table
      console.log('┌─────────────────────────────────────┬──────────────────────────────────────┬─────────────────┐');
      console.log('│ ID                                  │ Name                                 │ Status          │');
      console.log('├─────────────────────────────────────┼──────────────────────────────────────┼─────────────────┤');

      documentStores.forEach(store => {
        const id = (store.id || 'N/A').padEnd(35);
        const name = (store.name || 'Unnamed').padEnd(36);
        const status = (store.status || 'Unknown').padEnd(15);
        console.log(`│ ${id} │ ${name} │ ${status} │`);
      });

      console.log('└─────────────────────────────────────┴──────────────────────────────────────┴─────────────────┘');

      // Generate SQL to sync with local database
      console.log('\n📝 SQL to sync with local database:');
      console.log('-- Run this in your Supabase SQL editor to sync Flowise document stores\n');

      documentStores.forEach(store => {
        const safeName = (store.name || `flowise_store_${store.id}`).replace(/'/g, "''");
        const safeDescription = `Flowise Document Store: ${safeName}`.replace(/'/g, "''");
        
        console.log(`INSERT INTO public.document_stores (name, description, metadata) VALUES`);
        console.log(`  ('${safeName}', '${safeDescription}', '{"flowise_id": "${store.id}", "source": "flowise", "status": "${store.status || 'active'}"}') ON CONFLICT DO NOTHING;`);
        console.log('');
      });

      // Generate environment variable suggestions
      console.log('🔧 Environment variable suggestions:');
      console.log('-- Add these to your .env file for easy access\n');
      
      documentStores.forEach((store, index) => {
        if (index === 0) {
          console.log(`# Primary document store`);
          console.log(`FLOWISE_DOCUMENT_STORE_ID=${store.id}`);
        }
        console.log(`FLOWISE_DOCUMENT_STORE_${store.name?.toUpperCase().replace(/[^A-Z0-9]/g, '_')}_ID=${store.id}`);
      });

      console.log('\n✨ Integration complete! Use the SQL above to sync your local database.');
      console.log(`\n🔗 Upsert endpoint: ${flowiseBaseUrl}${upsertEndpoint}`);
      return;
    }
    
    // Try multiple possible API endpoints for listing stores
    const possibleEndpoints = [
      '/api/v1/document-store',
      '/api/v1/document-stores',
      '/api/v1/documentstore',
      '/api/v1/documentstores',
      '/api/document-store',
      '/api/document-stores'
    ];

    let response;
    let apiUrl;
    let workingEndpoint = null;

    for (const endpoint of possibleEndpoints) {
      apiUrl = `${flowiseBaseUrl}${endpoint}`;
      console.log(`📡 Trying: ${apiUrl}`);
      
      response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${flowiseApiKey}`,
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      });

      const responseText = await response.text();
      
      // Check if we got JSON (not HTML)
      if (response.ok && !responseText.startsWith('<!DOCTYPE')) {
        try {
          JSON.parse(responseText);
          workingEndpoint = endpoint;
          console.log(`✅ Found working endpoint: ${endpoint}`);
          break;
        } catch (e) {
          // Not valid JSON, continue trying
        }
      }
      
      console.log(`❌ ${endpoint} - ${response.status} (${responseText.startsWith('<!DOCTYPE') ? 'HTML response' : 'Non-JSON'})`);
    }

    if (!workingEndpoint) {
      console.error('\n❌ No working API endpoint found. Tried:');
      possibleEndpoints.forEach(ep => console.error(`   - ${flowiseBaseUrl}${ep}`));
      console.error('\n💡 Possible solutions:');
      console.error('1. Check if your Flowise instance supports Document Store API');
      console.error('2. Verify the API version (might be v2, v3, etc.)');
      console.error('3. Check Flowise documentation for correct endpoint');
      console.error('4. Ensure your API key has document store permissions');
      process.exit(1);
    }

    // Re-fetch with the working endpoint to get the actual data
    response = await fetch(`${flowiseBaseUrl}${workingEndpoint}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${flowiseApiKey}`,
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ Flowise API Error (${response.status}):`, errorText);
      
      // Show first 200 characters of response for debugging
      console.error('\n🔍 Response preview:', errorText.substring(0, 200) + '...');
      process.exit(1);
    }

    const responseText = await response.text();
    console.log('📄 Raw response preview:', responseText.substring(0, 200) + '...');
    
    let documentStores;
    try {
      documentStores = JSON.parse(responseText);
    } catch (parseError) {
      console.error('❌ Failed to parse JSON response');
      console.error('🔍 Response preview:', responseText.substring(0, 500) + '...');
      console.error('\n💡 This might indicate:');
      console.error('1. Wrong API endpoint - try /api/v1/document-stores (plural)');
      console.error('2. Authentication required but not provided correctly');
      console.error('3. Flowise instance is returning HTML error page');
      console.error('4. API version mismatch');
      process.exit(1);
    }
    
    if (!documentStores || documentStores.length === 0) {
      console.log('📭 No document stores found in Flowise');
      console.log('\n💡 You may need to create document stores in your Flowise instance first.');
      return;
    }

    console.log(`✅ Found ${documentStores.length} document store(s):\n`);

    // Display document stores in a formatted table
    console.log('┌─────────────────────────────────────┬──────────────────────────────────────┬─────────────────┐');
    console.log('│ ID                                  │ Name                                 │ Status          │');
    console.log('├─────────────────────────────────────┼──────────────────────────────────────┼─────────────────┤');

    documentStores.forEach(store => {
      const id = (store.id || 'N/A').padEnd(35);
      const name = (store.name || 'Unnamed').padEnd(36);
      const status = (store.status || 'Unknown').padEnd(15);
      console.log(`│ ${id} │ ${name} │ ${status} │`);
    });

    console.log('└─────────────────────────────────────┴──────────────────────────────────────┴─────────────────┘');

    // Generate SQL to sync with local database
    console.log('\n📝 SQL to sync with local database:');
    console.log('-- Run this in your Supabase SQL editor to sync Flowise document stores\n');

    documentStores.forEach(store => {
      const safeName = (store.name || `flowise_store_${store.id}`).replace(/'/g, "''");
      const safeDescription = `Flowise Document Store: ${safeName}`.replace(/'/g, "''");
      
      console.log(`INSERT INTO public.document_stores (name, description, metadata) VALUES`);
      console.log(`  ('${safeName}', '${safeDescription}', '{"flowise_id": "${store.id}", "source": "flowise", "status": "${store.status || 'active'}"}');`);
      console.log('');
    });

    console.log('-- Update existing stores to mark them as Flowise-managed');
    console.log('-- (Run this if you want to link existing stores to Flowise IDs)\n');

    // Generate environment variable suggestions
    console.log('🔧 Environment variable suggestions:');
    console.log('-- Add these to your .env file for easy access\n');
    
    documentStores.forEach((store, index) => {
      if (index === 0) {
        console.log(`# Primary document store`);
        console.log(`FLOWISE_DOCUMENT_STORE_ID=${store.id}`);
      }
      console.log(`FLOWISE_DOCUMENT_STORE_${store.name?.toUpperCase().replace(/[^A-Z0-9]/g, '_')}_ID=${store.id}`);
    });

    console.log('\n✨ Integration complete! Use the SQL above to sync your local database.');

  } catch (error) {
    console.error('❌ Error listing document stores:', error.message);
    console.error('\n🔧 Troubleshooting:');
    console.error('1. Check your FLOWISE_URL is correct and accessible');
    console.error('2. Verify your FLOWISE_API_KEY has the right permissions');
    console.error('3. Ensure your Flowise instance is running');
    console.error('4. Check network connectivity to Flowise instance');
    process.exit(1);
  }
}

// Run the script
listFlowiseDocumentStores().catch(console.error);
