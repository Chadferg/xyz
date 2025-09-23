#!/usr/bin/env node

/**
 * Script to create missing Flowise Document Stores based on pages table
 * Ensures every page has a corresponding document store (excluding E & D prefixes)
 */

import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';
import { v4 as uuidv4 } from 'uuid';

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

async function createMissingDocumentStores() {
  console.log('🔍 Creating Missing Flowise Document Stores...\n');

  // Get Flowise configuration
  const flowiseBaseUrl = process.env.FLOWISE_URL;
  const flowiseApiKey = process.env.FLOWISE_API_KEY;

  if (!flowiseBaseUrl || !flowiseApiKey) {
    console.error('❌ Error: Missing Flowise configuration');
    console.error('Please ensure FLOWISE_URL and FLOWISE_API_KEY are set in your .env file');
    process.exit(1);
  }

  try {
    const supabase = getSupabaseClient();

    // Step 1: Get all pages from Supabase (excluding E & D prefixes)
    console.log('📋 Fetching pages from Supabase...');
    const { data: pages, error: pagesError } = await supabase
      .from('pages')
      .select('page_prefix, page_name, page_slug')
      .not('page_prefix', 'like', 'E%')
      .not('page_prefix', 'like', 'D%')
      .order('page_prefix');

    if (pagesError) {
      console.error('❌ Error fetching pages:', pagesError);
      process.exit(1);
    }

    console.log(`✅ Found ${pages.length} pages (excluding E & D prefixes)\n`);

    // Step 2: Get existing Flowise document stores
    console.log('📡 Fetching existing Flowise document stores...');
    const response = await fetch(`${flowiseBaseUrl}/api/v1/document-store/store`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${flowiseApiKey}`,
        'Accept': '*/*'
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ Flowise API Error (${response.status}):`, errorText);
      process.exit(1);
    }

    const existingStores = await response.json();
    console.log(`✅ Found ${existingStores.length} existing document stores\n`);

    // Step 3: Create a map of existing stores by name
    const existingStoreNames = new Set(existingStores.map(store => store.name));

    // Step 4: Identify missing document stores
    const missingStores = [];
    
    pages.forEach(page => {
      const expectedStoreName = `${page.page_prefix}-${page.page_name}`;
      
      if (!existingStoreNames.has(expectedStoreName)) {
        missingStores.push({
          page_prefix: page.page_prefix,
          page_name: page.page_name,
          page_slug: page.page_slug,
          expected_name: expectedStoreName
        });
      }
    });

    console.log(`🔍 Analysis Results:`);
    console.log(`   📄 Total pages: ${pages.length}`);
    console.log(`   📦 Existing stores: ${existingStores.length}`);
    console.log(`   ❌ Missing stores: ${missingStores.length}\n`);

    if (missingStores.length === 0) {
      console.log('🎉 All document stores already exist! No action needed.');
      return;
    }

    // Step 5: Display missing stores
    console.log('📋 Missing Document Stores:');
    console.log('┌─────────────┬──────────────────────────────────────┬─────────────────────────────────────┐');
    console.log('│ Page Prefix │ Expected Store Name                  │ Page Description                    │');
    console.log('├─────────────┼──────────────────────────────────────┼─────────────────────────────────────┤');

    missingStores.forEach(store => {
      const prefix = store.page_prefix.padEnd(11);
      const name = store.expected_name.padEnd(36);
      const desc = (store.page_description || 'No description').substring(0, 35).padEnd(35);
      console.log(`│ ${prefix} │ ${name} │ ${desc} │`);
    });

    console.log('└─────────────┴──────────────────────────────────────┴─────────────────────────────────────┘\n');

    // Step 6: Create missing document stores
    console.log('🚀 Creating missing document stores...\n');

    let createdCount = 0;
    let errorCount = 0;

    for (const store of missingStores) {
      try {
        const storeData = {
          id: uuidv4(),
          name: store.expected_name,
          description: `Document store for ${store.page_name}`,
          loaders: "",
          whereUsed: "",
          status: "EMPTY",
          vectorStoreConfig: "",
          embeddingConfig: "",
          recordManagerConfig: "",
          createdDate: new Date().toISOString(),
          updatedDate: new Date().toISOString()
        };

        console.log(`📤 Creating: ${store.expected_name}`);

        const createResponse = await fetch(`${flowiseBaseUrl}/api/v1/document-store/store`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${flowiseApiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(storeData)
        });

        if (createResponse.ok) {
          const result = await createResponse.json();
          console.log(`   ✅ Created successfully (ID: ${result.id || storeData.id})`);
          createdCount++;

          // Also sync to local database
          try {
            const { error: syncError } = await supabase
              .from('document_stores')
              .upsert({
                name: store.expected_name,
                description: storeData.description,
                metadata: {
                  flowise_id: result.id || storeData.id,
                  source: 'flowise',
                  status: 'EMPTY',
                  page_prefix: store.page_prefix,
                  endpoint: `/api/v1/document-store/upsert/${result.id || storeData.id}`,
                  created_at: new Date().toISOString()
                },
                is_active: true
              }, {
                onConflict: 'name',
                ignoreDuplicates: false
              });

            if (!syncError) {
              console.log(`   💾 Synced to local database`);
            }
          } catch (syncErr) {
            console.log(`   ⚠️  Created in Flowise but sync to local DB failed: ${syncErr.message}`);
          }

        } else {
          const errorText = await createResponse.text();
          console.log(`   ❌ Failed: ${createResponse.status} - ${errorText}`);
          errorCount++;
        }

        // Add a small delay to avoid overwhelming the API
        await new Promise(resolve => setTimeout(resolve, 500));

      } catch (error) {
        console.log(`   ❌ Error creating ${store.expected_name}: ${error.message}`);
        errorCount++;
      }
    }

    // Step 7: Summary
    console.log(`\n📊 Creation Results:`);
    console.log(`   ✅ Successfully created: ${createdCount}`);
    console.log(`   ❌ Errors: ${errorCount}`);
    console.log(`   📄 Total processed: ${missingStores.length}`);

    if (createdCount > 0) {
      console.log('\n🔄 Refreshing document store list...');
      
      // Re-fetch to verify
      const verifyResponse = await fetch(`${flowiseBaseUrl}/api/v1/document-store/store`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${flowiseApiKey}`,
          'Accept': '*/*'
        }
      });

      if (verifyResponse.ok) {
        const updatedStores = await verifyResponse.json();
        console.log(`✅ Total document stores now: ${updatedStores.length}`);
        
        // Check if we now have all required stores
        const updatedStoreNames = new Set(updatedStores.map(store => store.name));
        const stillMissing = pages.filter(page => {
          const expectedName = `${page.page_prefix}-${page.page_name}`;
          return !updatedStoreNames.has(expectedName);
        });

        if (stillMissing.length === 0) {
          console.log('🎉 All required document stores now exist!');
        } else {
          console.log(`⚠️  Still missing ${stillMissing.length} document stores`);
        }
      }
    }

    console.log('\n✨ Document store creation process complete!');

  } catch (error) {
    console.error('❌ Error during document store creation:', error.message);
    console.error('\n🔧 Troubleshooting:');
    console.error('1. Check your FLOWISE_URL is correct and accessible');
    console.error('2. Verify your FLOWISE_API_KEY has create permissions');
    console.error('3. Ensure your Flowise instance supports document store creation');
    console.error('4. Check network connectivity to Flowise instance');
    console.error('5. Verify Supabase credentials for pages table access');
    process.exit(1);
  }
}

// Run the script
createMissingDocumentStores().catch(console.error);
