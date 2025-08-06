#!/usr/bin/env node

/**
 * Script to sync all documents from Flowise document stores to local database
 * This creates a local index of all documents for faster querying and management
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

async function syncFlowiseDocuments() {
  console.log('🔄 Syncing Flowise Documents to Local Database...\n');

  // Get Flowise configuration
  const flowiseBaseUrl = process.env.FLOWISE_URL;
  const flowiseApiKey = process.env.FLOWISE_API_KEY;

  if (!flowiseBaseUrl || !flowiseApiKey) {
    console.error('❌ Error: Missing Flowise configuration');
    process.exit(1);
  }

  try {
    const supabase = getSupabaseClient();

    // Step 1: Get all document stores from local database
    console.log('📋 Fetching document stores from local database...');
    const { data: documentStores, error: storesError } = await supabase
      .from('document_stores')
      .select('id, name, metadata')
      .eq('is_active', true)
      .not('metadata->flowise_id', 'is', null);

    if (storesError) {
      console.error('❌ Error fetching document stores:', storesError);
      process.exit(1);
    }

    const flowiseStores = documentStores.filter(store => store.metadata?.flowise_id);
    console.log(`✅ Found ${flowiseStores.length} Flowise document stores\n`);

    let totalDocuments = 0;
    let totalSynced = 0;
    let totalErrors = 0;

    // Step 2: Process each document store
    for (const store of flowiseStores) {
      const flowiseId = store.metadata.flowise_id;
      console.log(`🔍 Processing store: ${store.name} (${flowiseId})`);

      try {
        // Get document store details from Flowise
        const response = await fetch(`${flowiseBaseUrl}/api/v1/document-store/${flowiseId}`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${flowiseApiKey}`,
            'Accept': '*/*'
          }
        });

        if (!response.ok) {
          console.log(`   ⚠️  Could not fetch store details (${response.status})`);
          continue;
        }

        const storeData = await response.json();
        
        if (!storeData.loaders || storeData.loaders.length === 0) {
          console.log(`   📭 No documents found`);
          continue;
        }

        console.log(`   📄 Found ${storeData.loaders.length} loader(s)`);

        // Step 3: Process each loader in the store
        for (const loader of storeData.loaders) {
          try {
            // Process files in this loader
            if (loader.files && loader.files.length > 0) {
              for (const file of loader.files) {
                totalDocuments++;
                
                const documentData = {
                  document_store_id: store.id,
                  flowise_loader_id: loader.id,
                  flowise_file_id: file.id,
                  document_name: loader.loaderName || file.name || 'Unnamed Document',
                  original_filename: file.name,
                  file_size: file.size,
                  mime_type: file.mimePrefix,
                  loader_name: loader.loaderName,
                  loader_type: loader.loaderId,
                  splitter_name: loader.splitterName,
                  total_chunks: loader.totalChunks || 0,
                  total_characters: loader.totalChars || 0,
                  status: loader.status || 'UNKNOWN',
                  uploaded_at: file.uploaded ? new Date(file.uploaded).toISOString() : null,
                  processed_at: loader.status === 'SYNC' || loader.status === 'UPSERTED' ? new Date().toISOString() : null,
                  loader_config: loader.loaderConfig || {},
                  document_metadata: {},
                  splitter_config: loader.splitterConfig || {},
                  last_synced_at: new Date().toISOString()
                };

                // Try to parse metadata from loader config
                if (loader.loaderConfig?.metadata) {
                  try {
                    documentData.document_metadata = typeof loader.loaderConfig.metadata === 'string' 
                      ? JSON.parse(loader.loaderConfig.metadata)
                      : loader.loaderConfig.metadata;
                  } catch (e) {
                    documentData.document_metadata = { raw_metadata: loader.loaderConfig.metadata };
                  }
                }

                // Upsert the document
                const { error: upsertError } = await supabase
                  .from('flowise_documents')
                  .upsert(documentData, {
                    onConflict: 'document_store_id,flowise_loader_id,flowise_file_id',
                    ignoreDuplicates: false
                  });

                if (upsertError) {
                  console.log(`     ❌ Error syncing ${file.name}: ${upsertError.message}`);
                  totalErrors++;
                } else {
                  console.log(`     ✅ Synced: ${file.name}`);
                  totalSynced++;
                }
              }
            } else {
              // Handle loaders without files (e.g., text loaders)
              totalDocuments++;
              
              const documentData = {
                document_store_id: store.id,
                flowise_loader_id: loader.id,
                flowise_file_id: null,
                document_name: loader.loaderName || 'Text Content',
                original_filename: null,
                file_size: null,
                mime_type: 'text/plain',
                loader_name: loader.loaderName,
                loader_type: loader.loaderId,
                splitter_name: loader.splitterName,
                total_chunks: loader.totalChunks || 0,
                total_characters: loader.totalChars || 0,
                status: loader.status || 'UNKNOWN',
                uploaded_at: null,
                processed_at: loader.status === 'SYNC' || loader.status === 'UPSERTED' ? new Date().toISOString() : null,
                loader_config: loader.loaderConfig || {},
                document_metadata: {},
                splitter_config: loader.splitterConfig || {},
                last_synced_at: new Date().toISOString()
              };

              // Try to parse metadata
              if (loader.loaderConfig?.metadata) {
                try {
                  documentData.document_metadata = typeof loader.loaderConfig.metadata === 'string' 
                    ? JSON.parse(loader.loaderConfig.metadata)
                    : loader.loaderConfig.metadata;
                } catch (e) {
                  documentData.document_metadata = { raw_metadata: loader.loaderConfig.metadata };
                }
              }

              // Upsert the document
              const { error: upsertError } = await supabase
                .from('flowise_documents')
                .upsert(documentData, {
                  onConflict: 'document_store_id,flowise_loader_id,flowise_file_id',
                  ignoreDuplicates: false
                });

              if (upsertError) {
                console.log(`     ❌ Error syncing ${loader.loaderName}: ${upsertError.message}`);
                totalErrors++;
              } else {
                console.log(`     ✅ Synced: ${loader.loaderName}`);
                totalSynced++;
              }
            }
          } catch (loaderError) {
            console.log(`     ❌ Error processing loader ${loader.id}: ${loaderError.message}`);
            totalErrors++;
          }
        }

        // Small delay between stores
        await new Promise(resolve => setTimeout(resolve, 200));

      } catch (storeError) {
        console.log(`   ❌ Error processing store: ${storeError.message}`);
        totalErrors++;
      }

      console.log(''); // Empty line between stores
    }

    // Step 4: Summary
    console.log('📊 Sync Summary:');
    console.log(`   📦 Document Stores Processed: ${flowiseStores.length}`);
    console.log(`   📄 Total Documents Found: ${totalDocuments}`);
    console.log(`   ✅ Successfully Synced: ${totalSynced}`);
    console.log(`   ❌ Errors: ${totalErrors}`);

    // Step 5: Show some statistics
    const { data: stats } = await supabase
      .from('flowise_documents_with_stores')
      .select('store_name, status')
      .order('store_name');

    if (stats && stats.length > 0) {
      console.log('\n📈 Document Statistics by Store:');
      const storeStats = {};
      
      stats.forEach(doc => {
        if (!storeStats[doc.store_name]) {
          storeStats[doc.store_name] = { total: 0, by_status: {} };
        }
        storeStats[doc.store_name].total++;
        storeStats[doc.store_name].by_status[doc.status] = 
          (storeStats[doc.store_name].by_status[doc.status] || 0) + 1;
      });

      Object.entries(storeStats).forEach(([storeName, stats]) => {
        console.log(`   📁 ${storeName}: ${stats.total} documents`);
        Object.entries(stats.by_status).forEach(([status, count]) => {
          console.log(`      ${status}: ${count}`);
        });
      });
    }

    console.log('\n✨ Document sync complete!');

  } catch (error) {
    console.error('❌ Error during document sync:', error.message);
    console.error('\n🔧 Troubleshooting:');
    console.error('1. Check your FLOWISE_URL is correct and accessible');
    console.error('2. Verify your FLOWISE_API_KEY has the right permissions');
    console.error('3. Ensure your Supabase credentials are correct');
    console.error('4. Check that the flowise_documents table exists');
    process.exit(1);
  }
}

// Run the script
syncFlowiseDocuments().catch(console.error);
