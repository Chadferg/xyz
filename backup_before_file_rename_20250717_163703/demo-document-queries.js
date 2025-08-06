#!/usr/bin/env node

/**
 * Script to demonstrate advanced document querying capabilities
 * Shows how to use the flowise_documents system for document management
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

async function demoDocumentQueries() {
  console.log('📊 Demonstrating Advanced Document Queries...\n');

  try {
    const supabase = getSupabaseClient();

    // Query 1: Get all documents by store
    console.log('📋 Query 1: Documents by Store');
    const { data: docsByStore } = await supabase
      .from('flowise_documents_with_stores')
      .select('store_name, document_name, status, total_chunks, total_characters')
      .order('store_name, document_name');

    if (docsByStore && docsByStore.length > 0) {
      const storeGroups = {};
      docsByStore.forEach(doc => {
        if (!storeGroups[doc.store_name]) {
          storeGroups[doc.store_name] = [];
        }
        storeGroups[doc.store_name].push(doc);
      });

      Object.entries(storeGroups).forEach(([storeName, docs]) => {
        console.log(`   📁 ${storeName} (${docs.length} documents):`);
        docs.forEach((doc, index) => {
          console.log(`      ${index + 1}. ${doc.document_name}`);
          console.log(`         Status: ${doc.status}, Chunks: ${doc.total_chunks}, Characters: ${doc.total_characters}`);
        });
      });
    }

    // Query 2: Search documents by name pattern
    console.log('\n📋 Query 2: Documents containing "Letter"');
    const { data: letterDocs } = await supabase
      .from('flowise_documents_with_stores')
      .select('document_name, store_name, total_chunks')
      .ilike('document_name', '%letter%')
      .order('document_name');

    if (letterDocs && letterDocs.length > 0) {
      letterDocs.forEach((doc, index) => {
        console.log(`   ${index + 1}. ${doc.document_name} (${doc.store_name}) - ${doc.total_chunks} chunks`);
      });
    } else {
      console.log('   No documents found containing "Letter"');
    }

    // Query 3: Documents by status
    console.log('\n📋 Query 3: Documents by Status');
    const { data: statusStats } = await supabase
      .from('flowise_documents')
      .select('status')
      .order('status');

    if (statusStats && statusStats.length > 0) {
      const statusCounts = {};
      statusStats.forEach(doc => {
        statusCounts[doc.status] = (statusCounts[doc.status] || 0) + 1;
      });

      Object.entries(statusCounts).forEach(([status, count]) => {
        console.log(`   ${status}: ${count} documents`);
      });
    }

    // Query 4: Documents with metadata
    console.log('\n📋 Query 4: Documents with Rich Metadata');
    const { data: metaDocs } = await supabase
      .from('flowise_documents')
      .select('document_name, document_metadata, loader_config')
      .neq('document_metadata', '{}')
      .limit(5);

    if (metaDocs && metaDocs.length > 0) {
      metaDocs.forEach((doc, index) => {
        console.log(`   ${index + 1}. ${doc.document_name}`);
        console.log(`      Metadata: ${JSON.stringify(doc.document_metadata, null, 8)}`);
        console.log(`      Loader Config: ${JSON.stringify(doc.loader_config, null, 8)}`);
      });
    }

    // Query 5: Document statistics
    console.log('\n📋 Query 5: Document Statistics');
    const { data: stats } = await supabase
      .from('flowise_documents')
      .select('total_chunks, total_characters, file_size, mime_type');

    if (stats && stats.length > 0) {
      const totalChunks = stats.reduce((sum, doc) => sum + (doc.total_chunks || 0), 0);
      const totalCharacters = stats.reduce((sum, doc) => sum + (doc.total_characters || 0), 0);
      const totalSize = stats.reduce((sum, doc) => sum + (doc.file_size || 0), 0);
      
      const mimeTypes = {};
      stats.forEach(doc => {
        if (doc.mime_type) {
          mimeTypes[doc.mime_type] = (mimeTypes[doc.mime_type] || 0) + 1;
        }
      });

      console.log(`   📄 Total Documents: ${stats.length}`);
      console.log(`   🧩 Total Chunks: ${totalChunks.toLocaleString()}`);
      console.log(`   📝 Total Characters: ${totalCharacters.toLocaleString()}`);
      console.log(`   💾 Total File Size: ${formatFileSize(totalSize)}`);
      console.log(`   📎 File Types:`);
      Object.entries(mimeTypes).forEach(([type, count]) => {
        console.log(`      ${type}: ${count} files`);
      });
    }

    // Query 6: Recent documents
    console.log('\n📋 Query 6: Recently Uploaded Documents');
    const { data: recentDocs } = await supabase
      .from('flowise_documents_with_stores')
      .select('document_name, store_name, uploaded_at')
      .not('uploaded_at', 'is', null)
      .order('uploaded_at', { ascending: false })
      .limit(5);

    if (recentDocs && recentDocs.length > 0) {
      recentDocs.forEach((doc, index) => {
        const uploadDate = new Date(doc.uploaded_at).toLocaleDateString();
        console.log(`   ${index + 1}. ${doc.document_name} (${doc.store_name}) - ${uploadDate}`);
      });
    }

    // Query 7: Large documents
    console.log('\n📋 Query 7: Largest Documents by Character Count');
    const { data: largeDocs } = await supabase
      .from('flowise_documents_with_stores')
      .select('document_name, store_name, total_characters, total_chunks')
      .order('total_characters', { ascending: false })
      .limit(5);

    if (largeDocs && largeDocs.length > 0) {
      largeDocs.forEach((doc, index) => {
        console.log(`   ${index + 1}. ${doc.document_name} (${doc.store_name})`);
        console.log(`      ${doc.total_characters.toLocaleString()} characters, ${doc.total_chunks} chunks`);
      });
    }

    console.log('\n✨ Advanced query demonstration complete!');
    console.log('\n💡 These queries show how you can:');
    console.log('   • Track documents across multiple stores');
    console.log('   • Search by document names and content');
    console.log('   • Analyze document processing statistics');
    console.log('   • Monitor document metadata and configurations');
    console.log('   • Generate reports on document usage');

  } catch (error) {
    console.error('❌ Error running document queries:', error.message);
    process.exit(1);
  }
}

// Helper function to format file sizes
function formatFileSize(bytes) {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Run the script
demoDocumentQueries().catch(console.error);
