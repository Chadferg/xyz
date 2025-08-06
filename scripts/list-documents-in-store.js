#!/usr/bin/env node

/**
 * Script to list all documents loaded via specific document loaders within a document store
 * Shows detailed information about documents, loaders, and their status
 */

import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../.env') });

async function listDocumentsInStore(storeId, loaderFilter = null) {
  console.log('📋 Listing Documents in Flowise Document Store...\n');

  // Get Flowise configuration
  const flowiseBaseUrl = process.env.FLOWISE_URL;
  const flowiseApiKey = process.env.FLOWISE_API_KEY;

  if (!flowiseBaseUrl || !flowiseApiKey) {
    console.error('❌ Error: Missing Flowise configuration');
    console.error('Please ensure FLOWISE_URL and FLOWISE_API_KEY are set in your .env file');
    process.exit(1);
  }

  try {
    // Get specific document store details
    console.log(`🔍 Fetching document store: ${storeId}`);
    const response = await fetch(`${flowiseBaseUrl}/api/v1/document-store/${storeId}`, {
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

    const storeData = await response.json();
    console.log(`✅ Document Store: ${storeData.name || storeData.id}`);
    console.log(`📊 Status: ${storeData.status}`);
    console.log(`📄 Total Chunks: ${storeData.totalChunks || 0}`);
    console.log(`📝 Total Characters: ${storeData.totalChars || 0}\n`);

    if (!storeData.loaders || storeData.loaders.length === 0) {
      console.log('📭 No document loaders found in this store');
      return;
    }

    // Filter loaders if specified
    let loadersToShow = storeData.loaders;
    if (loaderFilter) {
      loadersToShow = storeData.loaders.filter(loader => 
        loader.id === loaderFilter || 
        loader.loaderName?.toLowerCase().includes(loaderFilter.toLowerCase())
      );
      
      if (loadersToShow.length === 0) {
        console.log(`❌ No loaders found matching filter: ${loaderFilter}`);
        return;
      }
    }

    console.log(`📦 Found ${loadersToShow.length} document loader(s):\n`);

    // Display each loader and its documents
    loadersToShow.forEach((loader, index) => {
      console.log(`${index + 1}. 📁 Loader: ${loader.loaderName || 'Unnamed'}`);
      console.log(`   🆔 ID: ${loader.id}`);
      console.log(`   📊 Status: ${loader.status}`);
      console.log(`   📄 Chunks: ${loader.totalChunks || 0}`);
      console.log(`   📝 Characters: ${loader.totalChars || 0}`);
      
      if (loader.splitterName) {
        console.log(`   ✂️  Splitter: ${loader.splitterName}`);
      }

      // Show loader configuration
      if (loader.loaderConfig) {
        console.log(`   ⚙️  Configuration:`);
        Object.entries(loader.loaderConfig).forEach(([key, value]) => {
          if (key !== 'metadata' && value && value !== '') {
            console.log(`      ${key}: ${value}`);
          }
        });
      }

      // Show metadata if available
      if (loader.loaderConfig?.metadata) {
        try {
          const metadata = typeof loader.loaderConfig.metadata === 'string' 
            ? JSON.parse(loader.loaderConfig.metadata)
            : loader.loaderConfig.metadata;
          
          console.log(`   📋 Metadata:`);
          Object.entries(metadata).forEach(([key, value]) => {
            console.log(`      ${key}: ${value}`);
          });
        } catch (e) {
          console.log(`   📋 Metadata: ${loader.loaderConfig.metadata}`);
        }
      }

      // Show files/documents
      if (loader.files && loader.files.length > 0) {
        console.log(`   📄 Documents (${loader.files.length}):`);
        loader.files.forEach((file, fileIndex) => {
          console.log(`      ${fileIndex + 1}. ${file.name}`);
          console.log(`         📏 Size: ${formatFileSize(file.size)}`);
          console.log(`         📅 Uploaded: ${formatDate(file.uploaded)}`);
          console.log(`         📊 Status: ${file.status}`);
          if (file.mimePrefix) {
            console.log(`         📎 Type: ${file.mimePrefix}`);
          }
        });
      } else if (loader.source && loader.source !== 'None') {
        console.log(`   📄 Source: ${loader.source}`);
      }

      console.log(''); // Empty line between loaders
    });

    // Summary statistics
    const totalFiles = loadersToShow.reduce((sum, loader) => 
      sum + (loader.files ? loader.files.length : 0), 0);
    const totalChunks = loadersToShow.reduce((sum, loader) => 
      sum + (loader.totalChunks || 0), 0);
    const totalChars = loadersToShow.reduce((sum, loader) => 
      sum + (loader.totalChars || 0), 0);

    console.log('📊 Summary:');
    console.log(`   📦 Loaders: ${loadersToShow.length}`);
    console.log(`   📄 Total Files: ${totalFiles}`);
    console.log(`   📄 Total Chunks: ${totalChunks}`);
    console.log(`   📝 Total Characters: ${totalChars}`);

  } catch (error) {
    console.error('❌ Error listing documents:', error.message);
    console.error('\n🔧 Troubleshooting:');
    console.error('1. Check your FLOWISE_URL is correct and accessible');
    console.error('2. Verify your FLOWISE_API_KEY has the right permissions');
    console.error('3. Ensure the document store ID is valid');
    console.error('4. Check network connectivity to Flowise instance');
    process.exit(1);
  }
}

// Helper functions
function formatFileSize(bytes) {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function formatDate(dateString) {
  if (!dateString) return 'Unknown';
  try {
    return new Date(dateString).toLocaleString();
  } catch (e) {
    return dateString;
  }
}

// Command line interface
const args = process.argv.slice(2);

if (args.length === 0) {
  console.log('📋 Flowise Document Store Document Lister\n');
  console.log('Usage:');
  console.log('  node scripts/list-documents-in-store.js <store-id> [loader-filter]');
  console.log('');
  console.log('Examples:');
  console.log('  # List all documents in a store');
  console.log('  node scripts/list-documents-in-store.js 977a0660-2843-4ea0-bcd0-37e3194ceb1f');
  console.log('');
  console.log('  # Filter by loader ID');
  console.log('  node scripts/list-documents-in-store.js 977a0660-2843-4ea0-bcd0-37e3194ceb1f 0855f767-8551-4354-b9fe-c1cacbd2eef0');
  console.log('');
  console.log('  # Filter by loader name (partial match)');
  console.log('  node scripts/list-documents-in-store.js 977a0660-2843-4ea0-bcd0-37e3194ceb1f "Letter"');
  console.log('');
  console.log('💡 Tip: Use the get-all-document-stores.js script to find store IDs');
  process.exit(0);
}

const storeId = args[0];
const loaderFilter = args[1] || null;

// Run the script
listDocumentsInStore(storeId, loaderFilter).catch(console.error);
