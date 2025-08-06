import fs from 'fs';
import https from 'https';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

// 1. First fetch all document stores from Supabase
async function getDocumentStores() {
  const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
  const { data, error } = await supabase
    .from('document_stores')
    .select('flowise_id, name');
  
  if (error) throw error;
  return data;
}

// 2. Upload file to a specific document store
async function uploadToDocumentStore(storeId, filePath) {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append('files', fs.createReadStream(filePath));
    formData.append('docId', crypto.randomUUID());
    formData.append('splitter', JSON.stringify({
      config: { chunkSize: 20000 }
    }));
    formData.append('metadata', '{}');
    formData.append('replaceExisting', 'true');
    formData.append('createNewDocStore', 'false');

    const options = {
      hostname: new URL(process.env.FLOWISE_URL).hostname,
      path: `/api/v1/document-store/upsert/${storeId}`,
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.FLOWISE_API_KEY}`,
        ...formData.getHeaders()
      }
    };

    const req = https.request(options, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    });

    req.on('error', reject);
    formData.pipe(req);
  });
}

// Main execution
async function main() {
  try {
    // Get all document stores
    const stores = await getDocumentStores();
    console.log('Available Document Stores:');
    stores.forEach(store => {
      console.log(`- ${store.name} (ID: ${store.flowise_id})`);
    });

    // Example usage - replace with actual file path
    // await uploadToDocumentStore(stores[0].flowise_id, './example.pdf');
    
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

main();
