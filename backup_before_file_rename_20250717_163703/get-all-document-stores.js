#!/usr/bin/env node

/**
 * Script to get ALL Flowise Document Stores using the proper API endpoint
 * Uses /document-store/store to get all 44 document stores directly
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

async function getAllFlowiseDocumentStores() {
  console.log('🔍 Getting ALL Flowise Document Stores using proper API...\n');

  // Get Flowise configuration
  const flowiseBaseUrl = process.env.FLOWISE_URL;
  const flowiseApiKey = process.env.FLOWISE_API_KEY;

  if (!flowiseBaseUrl || !flowiseApiKey) {
    console.error('❌ Error: Missing Flowise configuration');
    console.error('Please ensure FLOWISE_URL and FLOWISE_API_KEY are set in your .env file');
    process.exit(1);
  }

  try {
    // Use the correct API endpoint to get all document stores
    const apiUrl = `${flowiseBaseUrl}/api/v1/document-store/store`;
    console.log(`📡 Calling: ${apiUrl}`);
    
    const response = await fetch(apiUrl, {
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

    const documentStores = await response.json();
    console.log(`✅ Successfully retrieved ${documentStores.length} document stores\n`);

    // Display document stores in a formatted table
    console.log('┌─────────────────────────────────────┬──────────────────────────────────────┬─────────────────┐');
    console.log('│ ID                                  │ Name                                 │ Status          │');
    console.log('├─────────────────────────────────────┼──────────────────────────────────────┼─────────────────┤');

    documentStores.forEach(store => {
      const id = (store.id || 'N/A').padEnd(35);
      const name = (store.name || store.storeName || 'Unnamed').padEnd(36);
      const status = (store.status || 'active').padEnd(15);
      console.log(`│ ${id} │ ${name} │ ${status} │`);
    });

    console.log('└─────────────────────────────────────┴──────────────────────────────────────┴─────────────────┘');

    // Sync to database
    console.log('\n💾 Syncing to database...');
    
    const supabase = getSupabaseClient();
    let syncedCount = 0;
    let errorCount = 0;

    for (const store of documentStores) {
      try {
        const storeName = store.name || store.storeName || `Document Store ${store.id.substring(0, 8)}`;
        const storeDescription = store.description || `Flowise Document Store: ${storeName}`;
        
        const { data, error } = await supabase
          .from('document_stores')
          .upsert({
            name: storeName,
            description: storeDescription,
            metadata: {
              flowise_id: store.id,
              source: 'flowise',
              status: store.status || 'active',
              endpoint: `/api/v1/document-store/upsert/${store.id}`,
              discovered_at: new Date().toISOString(),
              original_data: store
            },
            is_active: true
          }, {
            onConflict: 'name',
            ignoreDuplicates: false
          });

        if (error) {
          console.error(`❌ Error syncing ${storeName}:`, error.message);
          errorCount++;
        } else {
          console.log(`✅ Synced: ${storeName}`);
          syncedCount++;
        }
      } catch (error) {
        console.error(`❌ Error syncing store ${store.id}:`, error.message);
        errorCount++;
      }
    }

    console.log(`\n📊 Sync Results:`);
    console.log(`   ✅ Successfully synced: ${syncedCount}`);
    console.log(`   ❌ Errors: ${errorCount}`);

    // Generate SQL for manual insertion if needed
    console.log('\n📝 SQL for manual insertion (if needed):');
    console.log('-- Run this in your Supabase SQL editor if automatic sync failed\n');

    documentStores.forEach(store => {
      const safeName = (store.name || store.storeName || `Document Store ${store.id.substring(0, 8)}`).replace(/'/g, "''");
      const safeDescription = `Flowise Document Store: ${safeName}`.replace(/'/g, "''");
      
      console.log(`INSERT INTO public.document_stores (name, description, metadata, is_active) VALUES`);
      console.log(`  ('${safeName}', '${safeDescription}', '{"flowise_id": "${store.id}", "source": "flowise", "status": "${store.status || 'active'}"}', true)`);
      console.log(`  ON CONFLICT (name) DO UPDATE SET`);
      console.log(`    description = EXCLUDED.description,`);
      console.log(`    metadata = EXCLUDED.metadata,`);
      console.log(`    updated_at = now();`);
      console.log('');
    });

    // Generate environment variable suggestions
    console.log('\n🔧 Environment variable suggestions:');
    console.log('-- Add these to your .env file for easy access\n');
    
    documentStores.slice(0, 5).forEach((store, index) => {
      if (index === 0) {
        console.log(`# Primary document store`);
        console.log(`FLOWISE_DOCUMENT_STORE_ID=${store.id}`);
      }
      const envName = (store.name || store.storeName || `STORE_${index + 1}`).toUpperCase().replace(/[^A-Z0-9]/g, '_');
      console.log(`FLOWISE_DOCUMENT_STORE_${envName}_ID=${store.id}`);
    });

    if (documentStores.length > 5) {
      console.log(`# ... and ${documentStores.length - 5} more stores available`);
    }

    console.log('\n✨ Document store discovery and sync complete!');
    console.log(`🔗 Found ${documentStores.length} document stores and synced ${syncedCount} to database`);

    // Show sample of the data structure
    if (documentStores.length > 0) {
      console.log('\n🔍 Sample document store data structure:');
      console.log(JSON.stringify(documentStores[0], null, 2));
    }

  } catch (error) {
    console.error('❌ Error getting document stores:', error.message);
    console.error('\n🔧 Troubleshooting:');
    console.error('1. Check your FLOWISE_URL is correct and accessible');
    console.error('2. Verify your FLOWISE_API_KEY has the right permissions');
    console.error('3. Ensure your Flowise instance is running');
    console.error('4. Check network connectivity to Flowise instance');
    console.error('5. Verify the /document-store/store endpoint is available');
    process.exit(1);
  }
}

// Run the script
getAllFlowiseDocumentStores().catch(console.error);
