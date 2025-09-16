#!/usr/bin/env node

/**
 * Script to insert sample documents into the flowise_documents table
 * Based on the actual documents visible in the Flowise UI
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

async function insertSampleDocuments() {
  console.log('📄 Inserting Sample Documents into Local Database...\n');

  try {
    const supabase = getSupabaseClient();

    // First, get the document store ID for "00435-Contracts post-award"
    console.log('🔍 Finding document store...');
    const { data: store, error: storeError } = await supabase
      .from('document_stores')
      .select('id, name')
      .eq('name', '00435-Contracts post-award')
      .single();

    if (storeError || !store) {
      console.error('❌ Could not find document store "00435-Contracts post-award"');
      console.error('Available stores:');
      const { data: allStores } = await supabase
        .from('document_stores')
        .select('name')
        .limit(10);
      allStores?.forEach(s => console.log(`   - ${s.name}`));
      process.exit(1);
    }

    console.log(`✅ Found store: ${store.name} (${store.id})\n`);

    // Sample documents based on what's visible in the Flowise UI
    const sampleDocuments = [
      {
        flowise_loader_id: uuidv4(),
        flowise_file_id: uuidv4(),
        document_name: 'Concrete cube test results',
        original_filename: 'Document 2 - Concrete Cube Test Register.pdf',
        file_size: 2652000, // Approximate size
        mime_type: 'application/pdf',
        loader_name: 'Concrete cube test results',
        loader_type: 'pdfFile',
        splitter_name: 'Recursive Character Text Splitter',
        total_chunks: 4,
        total_characters: 2652,
        status: 'UPSERTED',
        uploaded_at: new Date('2025-06-20T10:00:00Z').toISOString(),
        processed_at: new Date('2025-06-20T10:05:00Z').toISOString(),
        loader_config: {
          textSplitter: 'recursiveCharacterTextSplitter',
          chunkSize: 1000,
          chunkOverlap: 200
        },
        document_metadata: {
          document_type: 'test_results',
          discipline: 'construction',
          category: 'quality_control'
        }
      },
      {
        flowise_loader_id: uuidv4(),
        flowise_file_id: uuidv4(),
        document_name: 'Letter 1: contractor to engineer',
        original_filename: 'Letter 1-Contractor to Engineer - BB',
        file_size: 1899000,
        mime_type: 'application/pdf',
        loader_name: 'Letter 1: contractor to engineer',
        loader_type: 'pdfFile',
        splitter_name: 'Recursive Character Text Splitter',
        total_chunks: 2,
        total_characters: 1899,
        status: 'UPSERTED',
        uploaded_at: new Date('2025-06-21T09:00:00Z').toISOString(),
        processed_at: new Date('2025-06-21T09:03:00Z').toISOString(),
        loader_config: {
          textSplitter: 'recursiveCharacterTextSplitter',
          chunkSize: 1000,
          chunkOverlap: 200
        },
        document_metadata: {
          document_type: 'correspondence',
          discipline: 'contracts',
          category: 'communication'
        }
      },
      {
        flowise_loader_id: uuidv4(),
        flowise_file_id: uuidv4(),
        document_name: 'Letter 2: engineer to contractor',
        original_filename: 'Letter 2-Engineer to Contractor - UIC',
        file_size: 2458000,
        mime_type: 'application/pdf',
        loader_name: 'Letter 2: engineer to contractor',
        loader_type: 'pdfFile',
        splitter_name: 'Recursive Character Text Splitter',
        total_chunks: 3,
        total_characters: 2458,
        status: 'UPSERTED',
        uploaded_at: new Date('2025-06-21T11:00:00Z').toISOString(),
        processed_at: new Date('2025-06-21T11:02:00Z').toISOString(),
        loader_config: {
          textSplitter: 'recursiveCharacterTextSplitter',
          chunkSize: 1000,
          chunkOverlap: 200
        },
        document_metadata: {
          document_type: 'correspondence',
          discipline: 'contracts',
          category: 'communication'
        }
      },
      {
        flowise_loader_id: uuidv4(),
        flowise_file_id: uuidv4(),
        document_name: 'Letter 3: Contractor to Engineer',
        original_filename: 'Letter 3-Contractor to Engineer - BB',
        file_size: 3252000,
        mime_type: 'application/pdf',
        loader_name: 'Letter 3: Contractor to Engineer',
        loader_type: 'pdfFile',
        splitter_name: 'Recursive Character Text Splitter',
        total_chunks: 5,
        total_characters: 3252,
        status: 'UPSERTED',
        uploaded_at: new Date('2025-06-22T08:00:00Z').toISOString(),
        processed_at: new Date('2025-06-22T08:04:00Z').toISOString(),
        loader_config: {
          textSplitter: 'recursiveCharacterTextSplitter',
          chunkSize: 1000,
          chunkOverlap: 200
        },
        document_metadata: {
          document_type: 'correspondence',
          discipline: 'contracts',
          category: 'communication'
        }
      },
      {
        flowise_loader_id: uuidv4(),
        flowise_file_id: uuidv4(),
        document_name: 'Letter 4: engineer to contractor',
        original_filename: 'Letter 4 - Engineer to Contractor - UIC',
        file_size: 3054000,
        mime_type: 'application/pdf',
        loader_name: 'Letter 4: engineer to contractor',
        loader_type: 'pdfFile',
        splitter_name: 'Recursive Character Text Splitter',
        total_chunks: 6,
        total_characters: 3054,
        status: 'UPSERTED',
        uploaded_at: new Date('2025-06-22T14:00:00Z').toISOString(),
        processed_at: new Date('2025-06-22T14:03:00Z').toISOString(),
        loader_config: {
          textSplitter: 'recursiveCharacterTextSplitter',
          chunkSize: 1000,
          chunkOverlap: 200
        },
        document_metadata: {
          document_type: 'correspondence',
          discipline: 'contracts',
          category: 'communication'
        }
      },
      {
        flowise_loader_id: uuidv4(),
        flowise_file_id: uuidv4(),
        document_name: 'Scope of work - bridge',
        original_filename: 'Bridge Scope of Work.pdf',
        file_size: 8915000,
        mime_type: 'application/pdf',
        loader_name: 'Scope of work - bridge',
        loader_type: 'pdfFile',
        splitter_name: 'Recursive Character Text Splitter',
        total_chunks: 10,
        total_characters: 8915,
        status: 'UPSERTED',
        uploaded_at: new Date('2025-06-23T10:00:00Z').toISOString(),
        processed_at: new Date('2025-06-23T10:08:00Z').toISOString(),
        loader_config: {
          textSplitter: 'recursiveCharacterTextSplitter',
          chunkSize: 1000,
          chunkOverlap: 200
        },
        document_metadata: {
          document_type: 'scope_of_work',
          discipline: 'engineering',
          category: 'project_definition'
        }
      },
      {
        flowise_loader_id: uuidv4(),
        flowise_file_id: uuidv4(),
        document_name: 'Variation',
        original_filename: 'Document 1 - Variation Instruction No. VI-003.pdf',
        file_size: 3602000,
        mime_type: 'application/pdf',
        loader_name: 'Variation',
        loader_type: 'pdfFile',
        splitter_name: 'Recursive Character Text Splitter',
        total_chunks: 9,
        total_characters: 3602,
        status: 'UPSERTED',
        uploaded_at: new Date('2025-06-24T09:00:00Z').toISOString(),
        processed_at: new Date('2025-06-24T09:05:00Z').toISOString(),
        loader_config: {
          textSplitter: 'recursiveCharacterTextSplitter',
          chunkSize: 1000,
          chunkOverlap: 200
        },
        document_metadata: {
          document_type: 'variation_instruction',
          discipline: 'contracts',
          category: 'change_management'
        }
      },
      {
        flowise_loader_id: uuidv4(),
        flowise_file_id: null, // Text-based loader
        document_name: 'Variation 003',
        original_filename: null,
        file_size: null,
        mime_type: 'text/plain',
        loader_name: 'Variation 003',
        loader_type: 'textFile',
        splitter_name: 'Character Text Splitter',
        total_chunks: 1,
        total_characters: 3569,
        status: 'UPSERTED',
        uploaded_at: new Date('2025-06-24T15:00:00Z').toISOString(),
        processed_at: new Date('2025-06-24T15:01:00Z').toISOString(),
        loader_config: {
          textSplitter: 'characterTextSplitter',
          chunkSize: 4000,
          chunkOverlap: 0
        },
        document_metadata: {
          document_type: 'variation_text',
          discipline: 'contracts',
          category: 'change_management'
        }
      }
    ];

    console.log('📤 Inserting documents...\n');

    let insertedCount = 0;
    let errorCount = 0;

    for (const doc of sampleDocuments) {
      try {
        const documentData = {
          document_store_id: store.id,
          ...doc,
          last_synced_at: new Date().toISOString()
        };

        const { error: insertError } = await supabase
          .from('flowise_documents')
          .insert(documentData);

        if (insertError) {
          console.log(`   ❌ Error inserting ${doc.document_name}: ${insertError.message}`);
          errorCount++;
        } else {
          console.log(`   ✅ Inserted: ${doc.document_name}`);
          insertedCount++;
        }
      } catch (error) {
        console.log(`   ❌ Error inserting ${doc.document_name}: ${error.message}`);
        errorCount++;
      }
    }

    console.log(`\n📊 Insert Results:`);
    console.log(`   ✅ Successfully inserted: ${insertedCount}`);
    console.log(`   ❌ Errors: ${errorCount}`);
    console.log(`   📄 Total processed: ${sampleDocuments.length}`);

    // Verify the data was inserted
    console.log('\n🔍 Verifying inserted data...');
    const { data: verifyData, error: verifyError } = await supabase
      .from('flowise_documents_with_stores')
      .select('store_name, document_name, status, total_chunks, total_characters')
      .eq('store_name', '00435-Contracts post-award');

    if (verifyError) {
      console.log(`   ❌ Error verifying data: ${verifyError.message}`);
    } else {
      console.log(`   ✅ Found ${verifyData.length} documents in view`);
      console.log('\n📋 Documents in flowise_documents_with_stores view:');
      verifyData.forEach((doc, index) => {
        console.log(`   ${index + 1}. ${doc.document_name}`);
        console.log(`      Status: ${doc.status}, Chunks: ${doc.total_chunks}, Characters: ${doc.total_characters}`);
      });
    }

    console.log('\n✨ Sample document insertion complete!');

  } catch (error) {
    console.error('❌ Error inserting sample documents:', error.message);
    console.error('\n🔧 Troubleshooting:');
    console.error('1. Ensure the flowise_documents table has been created');
    console.error('2. Check your Supabase credentials');
    console.error('3. Verify the document_stores table has the required store');
    process.exit(1);
  }
}

// Run the script
insertSampleDocuments().catch(console.error);
