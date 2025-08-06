import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

async function testEmbedding() {
  try {
    // Insert a test document with known content
    const testContent = "This is a test document for dimension checking";
    const { data, error } = await supabase
      .from('a_00435_contracts_post_vector')
      .insert([{
        content: testContent,
        metadata: { test: true },
        embedding: Array(1536).fill(0) // Temporary placeholder
      }])
      .select();

    if (error) throw error;
    console.log('Test insert successful:', data);
  } catch (err) {
    console.error('Error:', err.message);
    if (err.message.includes('dimension')) {
      console.log('The error suggests a dimension mismatch between your embeddings and table definition');
    }
  }
}

testEmbedding();
