#!/usr/bin/env node

/**
 * Script to query and display documents from the local database
 * This demonstrates how to use the flowise_documents table for document management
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

async function queryLocalDocuments() {
  console.log('📋 Querying Local Document Database...\n');

  try {
    const supabase = getSupabaseClient();

    // Check if the flowise_documents table exists and has data
    console.log('🔍 Checking flowise_documents table...');
    const { data: documents, error: docsError, count } = await supabase
      .from('flowise_documents')
      .select('*', { count: 'exact' })
      .limit(5);

    if (docsError) {
      console.log(`   ❌ Error querying flowise_documents: ${docsError.message}`);
      console.log('   💡 This is expected if the table is empty or doesn\'t exist yet');
    } else {
      console.log(`   ✅ Found ${count} documents in local database`);
      if (documents && documents.length > 0) {
        console.log('   📄 Sample documents:');
        documents.forEach((doc, index) => {
          console.log(`      ${index + 1}. ${doc.document_name} (${doc.status})`);
        });
      }
    }

    // Check the document_stores table
    console.log('\n🔍 Checking document_stores table...');
    const { data: stores, error: storesError } = await supabase
      .from('document_stores')
      .select('id, name, metadata')
      .eq('is_active', true)
      .not('metadata->flowise_id', 'is', null)
      .limit(10);

    if (storesError) {
      console.log(`   ❌ Error querying document_stores: ${storesError.message}`);
    } else {
      console.log(`   ✅ Found ${stores.length} active Flowise document stores`);
      console.log('   📦 Sample stores:');
      stores.forEach((store, index) => {
        console.log(`      ${index + 1}. ${store.name} (${store.metadata?.flowise_id})`);
      });
    }

    // Try the view if it exists
    console.log('\n🔍 Checking flowise_documents_with_stores view...');
    const { data: viewData, error: viewError } = await supabase
      .from('flowise_documents_with_stores')
      .select('store_name, document_name, status')
      .limit(5);

    if (viewError) {
      console.log(`   ❌ Error querying view: ${viewError.message}`);
    } else {
      console.log(`   ✅ View is working, found ${viewData.length} records`);
      if (viewData && viewData.length > 0) {
        console.log('   📄 Sample view data:');
        viewData.forEach((item, index) => {
          console.log(`      ${index + 1}. ${item.store_name}: ${item.document_name} (${item.status})`);
        });
      }
    }

    // Show some example queries
    console.log('\n📊 Example Queries You Can Run:');
    console.log('');
    console.log('1. Get all documents by store:');
    console.log('   SELECT store_name, COUNT(*) as doc_count');
    console.log('   FROM flowise_documents_with_stores');
    console.log('   GROUP BY store_name ORDER BY doc_count DESC;');
    console.log('');
    console.log('2. Find documents by status:');
    console.log('   SELECT * FROM flowise_documents_with_stores');
    console.log('   WHERE status = \'SYNC\';');
    console.log('');
    console.log('3. Search documents by name:');
    console.log('   SELECT * FROM flowise_documents_with_stores');
    console.log('   WHERE document_name ILIKE \'%contract%\';');
    console.log('');
    console.log('4. Get documents with metadata:');
    console.log('   SELECT document_name, document_metadata, loader_config');
    console.log('   FROM flowise_documents');
    console.log('   WHERE document_metadata != \'{}\';');

    console.log('\n✨ Query complete!');

  } catch (error) {
    console.error('❌ Error querying local documents:', error.message);
    console.error('\n🔧 Troubleshooting:');
    console.error('1. Ensure the flowise_documents table has been created');
    console.error('2. Run the SQL script: sql/create_flowise_documents_table.sql');
    console.error('3. Check your Supabase credentials');
    process.exit(1);
  }
}

// Run the script
queryLocalDocuments().catch(console.error);
