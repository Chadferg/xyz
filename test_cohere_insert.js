import { SupabaseVectorStore } from '@langchain/community/vectorstores/supabase';
import { createClient } from '@supabase/supabase-js';
import { CohereEmbeddings } from '@langchain/cohere';

// Initialize clients
import 'dotenv/config';
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

const embeddings = new CohereEmbeddings({
  apiKey: process.env.COHERE_API_KEY,
  model: "embed-english-v3.0"
});

async function testInsert() {
  const vectorStore = new SupabaseVectorStore(embeddings, {
    client: supabase,
    tableName: "a_test",
    queryName: "match_documents_test"
  });

  await vectorStore.addDocuments([{
    pageContent: "Test document for Cohere embeddings",
    metadata: { test: true }
  }]);

  console.log("Document inserted successfully");
}

testInsert().catch(console.error);
