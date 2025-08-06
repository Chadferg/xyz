import { OpenAIEmbeddings } from '@langchain/openai';
import dotenv from 'dotenv';
dotenv.config();

async function testEmbeddingDimensions() {
  try {
    const embeddings = new OpenAIEmbeddings({
      openAIApiKey: process.env.OPENAI_API_KEY,
      modelName: "text-embedding-ada-002"
    });

    const text = "Test document for dimension verification";
    const embedding = await embeddings.embedQuery(text);
    
    console.log(`Embedding dimensions: ${embedding.length}`);
    console.log('First 10 values:', embedding.slice(0, 10));
  } catch (err) {
    console.error('Error:', err);
  }
}

testEmbeddingDimensions();
