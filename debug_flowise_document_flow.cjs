require('dotenv').config();
const { SupabaseVectorStore } = require('@langchain/community/vectorstores/supabase');
const { createClient } = require('@supabase/supabase-js');

// Initialize clients
const supabaseUrl = process.env.SUPABASE_URL || 'https://mseizswoiwyewsidknta.supabase.co';
const supabaseKey = process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjUzNTEwNjAsImV4cCI6MjA0MDkyNzA2MH0.8gQFNBNO6u_ErGK3isgj3mn81JtOps8ReXCz45wuBgU';

const supabase = createClient(supabaseUrl, supabaseKey);

// Mock embeddings object with required methods (1536 dimensions)
const embeddings = {
  embedDocuments: async () => [Array(1536).fill(0.1)], // Return dummy 1536-dim vector
  embedQuery: async () => Array(1536).fill(0.1) // Return dummy 1536-dim vector
};

async function debugDocumentFlow(docContent) {
  try {
    console.log('=== Document Processing Debug ===');
    
    // 1. Document chunking simulation
    console.log('\n1. Document Chunks:');
    const chunks = [{
      pageContent: docContent,
      metadata: { 
        source: 'debug-doc',
        id: 'debug-' + Date.now() 
      }
    }];
    console.log(chunks);

    // 2. Skip real embeddings, use dummy data
    console.log('\n2. Using dummy embeddings (skipped generation)');
    const realEmbeddings = await embeddings.embedDocuments([docContent]);
    console.log('Dummy embedding dimensions (1536 expected):', realEmbeddings[0].length);
    
    // 3. Supabase insertion
    console.log('\n3. Supabase Insertion:');
    const vectorStore = new SupabaseVectorStore(
      embeddings,
      {
        client: supabase,
        tableName: 'a_00435_contracts_post_vector',
        queryName: 'match_documents'
      }
    );

    await vectorStore.addDocuments(chunks);
    console.log('Insertion completed successfully');
    
  } catch (err) {
    console.error('Full error details:', {
      message: err.message,
      stack: err.stack,
      response: err.response?.data
    });
  }
}

// Test with sample document
debugDocumentFlow('Test document for debugging Flowise document processing');
