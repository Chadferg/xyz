#!/usr/bin/env node
import https from 'https';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

async function fetchFlowiseStores() {
  return new Promise((resolve, reject) => {
    const apiUrl = `${process.env.FLOWISE_URL}/api/v1/document-store/store`;
    console.log(`Calling Flowise API: ${apiUrl}`);
    
    const options = {
      hostname: new URL(apiUrl).hostname,
      path: new URL(apiUrl).pathname,
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${process.env.FLOWISE_API_KEY}`,
        'Accept': 'application/json'
      }
    };

    const req = https.request(options, res => {
      let data = '';
      console.log(`Flowise API Status: ${res.statusCode}`);
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          if (res.statusCode !== 200) {
            console.error('API Response:', data);
            throw new Error(`Flowise API returned ${res.statusCode}`);
          }
          if (data.startsWith('<!DOCTYPE')) {
            console.error('First 100 chars of response:', data.substring(0, 100));
            throw new Error(`Flowise API returned HTML. Verify:
1. Correct endpoint: ${apiUrl}
2. Valid API key (current key length: ${process.env.FLOWISE_API_KEY?.length || 0} chars)
3. Try alternate endpoint: ${process.env.FLOWISE_URL}/api/v1/prediction`);
          }
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    });

    req.on('error', reject);
    req.end();
  });
}

async function main() {
  try {
    const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
    const stores = await fetchFlowiseStores();

    const { error } = await supabase
      .from('document_stores')
      .insert(stores.map(store => ({
        id: store.id,
        name: store.name,
        description: store.description,
        flowise_id: store.id,
        metadata: store,
        store_type: 'flowise',
        is_active: true,
        created_at: new Date(),
        updated_at: new Date()
      })));

    if (error) throw error;
    console.log(`Inserted ${stores.length} document stores`);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

main();
