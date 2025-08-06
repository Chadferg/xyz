#!/usr/bin/env node

/**
 * Script to discover ALL Flowise Document Stores and sync them to the database
 * This script will find all available document stores and update the local database
 */

import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../.env') });

// Initialize Supabase client
const getSupabaseClient = () => {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  
  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error('Missing Supabase configuration');
  }
  
  return createClient(supabaseUrl, supabaseServiceKey);
};

async function discoverAllFlowiseDocumentStores() {
  console.log('🔍 Discovering ALL Flowise Document Stores...\n');

  // Get Flowise configuration
  const flowiseBaseUrl = process.env.FLOWISE_URL;
  const flowiseApiKey = process.env.FLOWISE_API_KEY;

  if (!flowiseBaseUrl || !flowiseApiKey) {
    console.error('❌ Error: Missing Flowise configuration');
    console.error('Please ensure FLOWISE_URL and FLOWISE_API_KEY are set in your .env file');
    process.exit(1);
  }

  try {
    // Method 1: Try to get all chatflows and extract document store IDs
    console.log('📡 Method 1: Checking chatflows for document store references...');
    
    const chatflowsResponse = await fetch(`${flowiseBaseUrl}/api/v1/chatflows`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${flowiseApiKey}`,
        'Accept': 'application/json'
      }
    });

    let documentStoreIds = new Set();
    
    if (chatflowsResponse.ok) {
      const chatflows = await chatflowsResponse.json();
      console.log(`✅ Found ${chatflows.length} chatflows`);
      
      // Extract document store IDs from chatflow configurations
      chatflows.forEach(chatflow => {
        if (chatflow.flowData) {
          const flowDataStr = typeof chatflow.flowData === 'string' 
            ? chatflow.flowData 
            : JSON.stringify(chatflow.flowData);
          
          // Look for document store patterns in the flow data
          const docStoreMatches = flowDataStr.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g);
          if (docStoreMatches) {
            docStoreMatches.forEach(id => documentStoreIds.add(id));
          }
        }
      });
      
      console.log(`🎯 Found ${documentStoreIds.size} potential document store IDs from chatflows`);
    } else {
      console.log('⚠️ Could not fetch chatflows, trying direct approach...');
    }

    // Method 2: Try known document store ID
    const knownDocStoreId = '977a0660-2843-4ea0-bcd0-37e3194ceb1f';
    documentStoreIds.add(knownDocStoreId);
    console.log(`➕ Added known document store ID: ${knownDocStoreId}`);

    // Method 3: Test each potential document store ID
    console.log('\n🧪 Testing document store endpoints...');
    
    const validDocumentStores = [];
    
    for (const storeId of documentStoreIds) {
      const testUrl = `${flowiseBaseUrl}/api/v1/document-store/upsert/${storeId}`;
      
      try {
        const testResponse = await fetch(testUrl, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${flowiseApiKey}`,
            'Accept': 'application/json'
          }
        });
        
        if (testResponse.status === 200 || testResponse.status === 405) {
          console.log(`✅ Valid document store: ${storeId}`);
          
          // Try to get actual document store name and info
          let storeName = `Document Store ${storeId.substring(0, 8)}`;
          let storeDescription = 'Flowise Document Store';
          
          // Method 1: Try to get document store details directly
          try {
            const detailsUrl = `${flowiseBaseUrl}/api/v1/document-store/${storeId}`;
            const detailsResponse = await fetch(detailsUrl, {
              method: 'GET',
              headers: {
                'Authorization': `Bearer ${flowiseApiKey}`,
                'Accept': 'application/json'
              }
            });
            
            if (detailsResponse.ok) {
              const storeDetails = await detailsResponse.json();
              if (storeDetails.name) {
                storeName = storeDetails.name;
                console.log(`   📝 Found name: ${storeName}`);
              }
              if (storeDetails.description) {
                storeDescription = storeDetails.description;
              }
            }
          } catch (e) {
            // Ignore errors, continue with fallback methods
          }
          
          // Method 2: Search chatflows for this document store ID to find context
          if (storeName.startsWith('Document Store')) {
            try {
              const matchingChatflows = chatflows.filter(chatflow => {
                const flowDataStr = typeof chatflow.flowData === 'string' 
                  ? chatflow.flowData 
                  : JSON.stringify(chatflow.flowData);
                return flowDataStr.includes(storeId);
              });
              
              if (matchingChatflows.length > 0) {
                // Use the first chatflow name as a hint for the document store name
                const chatflowName = matchingChatflows[0].name;
                if (chatflowName && chatflowName !== 'Untitled') {
                  storeName = `${chatflowName} Document Store`;
                  console.log(`   🔗 Inferred name from chatflow: ${storeName}`);
                }
              }
            } catch (e) {
              // Ignore errors
            }
          }
          
          // Method 3: Try to get vector store info that might contain the name
          if (storeName.startsWith('Document Store')) {
            try {
              const vectorStoreUrl = `${flowiseBaseUrl}/api/v1/vector/upsert/${storeId}`;
              const vectorResponse = await fetch(vectorStoreUrl, {
                method: 'GET',
                headers: {
                  'Authorization': `Bearer ${flowiseApiKey}`,
                  'Accept': 'application/json'
                }
              });
              
              if (vectorResponse.ok) {
                const vectorData = await vectorResponse.json();
                if (vectorData.name || vectorData.storeName) {
                  storeName = vectorData.name || vectorData.storeName;
                  console.log(`   🎯 Found vector store name: ${storeName}`);
                }
              }
            } catch (e) {
              // Ignore errors
            }
          }
          
          validDocumentStores.push({
            id: storeId,
            name: storeName,
            description: storeDescription,
            status: 'active',
            endpoint: `/api/v1/document-store/upsert/${storeId}`
          });
        } else {
          console.log(`❌ Invalid document store: ${storeId} (${testResponse.status})`);
        }
      } catch (error) {
        console.log(`❌ Error testing ${storeId}: ${error.message}`);
      }
    }

    if (validDocumentStores.length === 0) {
      console.log('\n📭 No valid document stores found');
      console.log('💡 This might mean:');
      console.log('1. No document stores are configured in your Flowise instance');
      console.log('2. The API endpoints are different than expected');
      console.log('3. Authentication issues');
      return;
    }

    console.log(`\n✅ Found ${validDocumentStores.length} valid document store(s):\n`);

    // Display document stores in a formatted table
    console.log('┌─────────────────────────────────────┬──────────────────────────────────────┬─────────────────┐');
    console.log('│ ID                                  │ Name                                 │ Status          │');
    console.log('├─────────────────────────────────────┼──────────────────────────────────────┼─────────────────┤');

    validDocumentStores.forEach(store => {
      const id = (store.id || 'N/A').padEnd(35);
      const name = (store.name || 'Unnamed').padEnd(36);
      const status = (store.status || 'Unknown').padEnd(15);
      console.log(`│ ${id} │ ${name} │ ${status} │`);
    });

    console.log('└─────────────────────────────────────┴──────────────────────────────────────┴─────────────────┘');

    // Sync to database
    console.log('\n💾 Syncing to database...');
    
    const supabase = getSupabaseClient();
    let syncedCount = 0;
    let errorCount = 0;

    for (const store of validDocumentStores) {
      try {
        const { data, error } = await supabase
          .from('document_stores')
          .upsert({
            name: store.name,
            description: store.description,
            metadata: {
              flowise_id: store.id,
              source: 'flowise',
              status: store.status,
              endpoint: store.endpoint,
              discovered_at: new Date().toISOString()
            },
            is_active: true
          }, {
            onConflict: 'name',
            ignoreDuplicates: false
          });

        if (error) {
          console.error(`❌ Error syncing ${store.name}:`, error.message);
          errorCount++;
        } else {
          console.log(`✅ Synced: ${store.name}`);
          syncedCount++;
        }
      } catch (error) {
        console.error(`❌ Error syncing ${store.name}:`, error.message);
        errorCount++;
      }
    }

    console.log(`\n📊 Sync Results:`);
    console.log(`   ✅ Successfully synced: ${syncedCount}`);
    console.log(`   ❌ Errors: ${errorCount}`);

    // Generate environment variable suggestions
    console.log('\n🔧 Environment variable suggestions:');
    console.log('-- Add these to your .env file for easy access\n');
    
    validDocumentStores.forEach((store, index) => {
      if (index === 0) {
        console.log(`# Primary document store`);
        console.log(`FLOWISE_DOCUMENT_STORE_ID=${store.id}`);
      }
      const envName = store.name.toUpperCase().replace(/[^A-Z0-9]/g, '_');
      console.log(`FLOWISE_DOCUMENT_STORE_${envName}_ID=${store.id}`);
    });

    console.log('\n✨ Discovery and sync complete!');
    console.log(`🔗 Found ${validDocumentStores.length} document stores and synced ${syncedCount} to database`);

  } catch (error) {
    console.error('❌ Error during discovery:', error.message);
    console.error('\n🔧 Troubleshooting:');
    console.error('1. Check your FLOWISE_URL is correct and accessible');
    console.error('2. Verify your FLOWISE_API_KEY has the right permissions');
    console.error('3. Ensure your Flowise instance is running');
    console.error('4. Check network connectivity to Flowise instance');
    console.error('5. Verify Supabase credentials for database sync');
    process.exit(1);
  }
}

// Run the script
discoverAllFlowiseDocumentStores().catch(console.error);
