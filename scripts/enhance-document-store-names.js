#!/usr/bin/env node

/**
 * Script to enhance document store names with better descriptions
 * This script allows manual naming and tries additional methods to get meaningful names
 */

import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';
import readline from 'readline';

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

// Create readline interface for user input
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
}

async function enhanceDocumentStoreNames() {
  console.log('🏷️  Enhancing Document Store Names...\n');

  const flowiseBaseUrl = process.env.FLOWISE_URL;
  const flowiseApiKey = process.env.FLOWISE_API_KEY;

  if (!flowiseBaseUrl || !flowiseApiKey) {
    console.error('❌ Error: Missing Flowise configuration');
    process.exit(1);
  }

  try {
    const supabase = getSupabaseClient();
    
    // Get current document stores from database
    const { data: stores, error } = await supabase
      .from('document_stores')
      .select('*')
      .eq('is_active', true)
      .order('name');

    if (error) {
      console.error('❌ Error fetching document stores:', error);
      process.exit(1);
    }

    console.log(`📋 Found ${stores.length} document stores in database\n`);

    // Get chatflows for context
    const chatflowsResponse = await fetch(`${flowiseBaseUrl}/api/v1/chatflows`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${flowiseApiKey}`,
        'Accept': 'application/json'
      }
    });

    let chatflows = [];
    if (chatflowsResponse.ok) {
      chatflows = await chatflowsResponse.json();
      console.log(`📡 Loaded ${chatflows.length} chatflows for context analysis\n`);
    }

    // Process each store
    for (const store of stores) {
      if (!store.metadata?.flowise_id) {
        console.log(`⏭️  Skipping ${store.name} (not a Flowise store)`);
        continue;
      }

      console.log(`\n🔍 Processing: ${store.name}`);
      console.log(`   ID: ${store.metadata.flowise_id}`);

      // Try to find chatflows that use this document store
      const relatedChatflows = chatflows.filter(chatflow => {
        const flowDataStr = typeof chatflow.flowData === 'string' 
          ? chatflow.flowData 
          : JSON.stringify(chatflow.flowData);
        return flowDataStr.includes(store.metadata.flowise_id);
      });

      if (relatedChatflows.length > 0) {
        console.log(`   🔗 Found in ${relatedChatflows.length} chatflow(s):`);
        relatedChatflows.slice(0, 3).forEach(cf => {
          console.log(`      - ${cf.name}`);
        });
        if (relatedChatflows.length > 3) {
          console.log(`      ... and ${relatedChatflows.length - 3} more`);
        }
      } else {
        console.log(`   ⚠️  No related chatflows found`);
      }

      // Suggest better names based on chatflow context
      let suggestedNames = [];
      
      if (relatedChatflows.length > 0) {
        // Extract meaningful parts from chatflow names
        relatedChatflows.forEach(cf => {
          if (cf.name && cf.name !== 'Untitled') {
            // Clean up the name and suggest variations
            const cleanName = cf.name
              .replace(/[^a-zA-Z0-9\s]/g, ' ')
              .replace(/\s+/g, ' ')
              .trim();
            
            suggestedNames.push(`${cleanName} Documents`);
            suggestedNames.push(`${cleanName} Knowledge Base`);
            
            // Extract key words
            const words = cleanName.split(' ').filter(w => w.length > 3);
            if (words.length > 0) {
              suggestedNames.push(`${words[0]} Document Store`);
            }
          }
        });
      }

      // Add some generic suggestions
      suggestedNames.push(`General Documents ${store.metadata.flowise_id.substring(0, 8)}`);
      suggestedNames.push(`Knowledge Base ${store.metadata.flowise_id.substring(0, 8)}`);
      suggestedNames.push(`Document Collection ${store.metadata.flowise_id.substring(0, 8)}`);

      // Remove duplicates and limit suggestions
      suggestedNames = [...new Set(suggestedNames)].slice(0, 5);

      console.log(`\n   💡 Suggested names:`);
      suggestedNames.forEach((name, index) => {
        console.log(`      ${index + 1}. ${name}`);
      });

      // Ask user for input
      console.log(`\n   Current name: "${store.name}"`);
      const choice = await askQuestion(`   Enter new name (or press Enter to keep current, or number for suggestion): `);

      let newName = store.name;
      let newDescription = store.description;

      if (choice.trim() === '') {
        console.log(`   ✅ Keeping current name: ${store.name}`);
      } else if (/^\d+$/.test(choice.trim())) {
        const index = parseInt(choice.trim()) - 1;
        if (index >= 0 && index < suggestedNames.length) {
          newName = suggestedNames[index];
          newDescription = `Flowise Document Store: ${newName}`;
          console.log(`   ✅ Selected suggestion: ${newName}`);
        } else {
          console.log(`   ❌ Invalid suggestion number, keeping current name`);
        }
      } else {
        newName = choice.trim();
        newDescription = `Flowise Document Store: ${newName}`;
        console.log(`   ✅ Using custom name: ${newName}`);
      }

      // Update the database if name changed
      if (newName !== store.name) {
        const { error: updateError } = await supabase
          .from('document_stores')
          .update({
            name: newName,
            description: newDescription,
            updated_at: new Date().toISOString()
          })
          .eq('id', store.id);

        if (updateError) {
          console.log(`   ❌ Error updating: ${updateError.message}`);
        } else {
          console.log(`   💾 Updated in database`);
        }
      }
    }

    console.log('\n✨ Document store name enhancement complete!');
    
    // Show final summary
    const { data: updatedStores } = await supabase
      .from('document_stores')
      .select('name, metadata')
      .eq('is_active', true)
      .order('name');

    console.log('\n📊 Final document store names:');
    console.log('┌──────────────────────────────────────┬─────────────────────────────────────┐');
    console.log('│ Name                                 │ Flowise ID                          │');
    console.log('├──────────────────────────────────────┼─────────────────────────────────────┤');
    
    updatedStores?.forEach(store => {
      const name = (store.name || 'Unknown').padEnd(36);
      const id = store.metadata?.flowise_id ? 
        store.metadata.flowise_id.substring(0, 35) : 
        'N/A'.padEnd(35);
      console.log(`│ ${name} │ ${id} │`);
    });
    
    console.log('└──────────────────────────────────────┴─────────────────────────────────────┘');

  } catch (error) {
    console.error('❌ Error enhancing names:', error.message);
    process.exit(1);
  } finally {
    rl.close();
  }
}

// Run the script
enhanceDocumentStoreNames().catch(console.error);
