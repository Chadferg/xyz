#!/usr/bin/env node

/**
 * Script to inspect the pages table structure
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

async function inspectPagesTable() {
  console.log('🔍 Inspecting pages table structure...\n');

  try {
    const supabase = getSupabaseClient();

    // Get a few sample rows to see the structure
    const { data: samplePages, error } = await supabase
      .from('pages')
      .select('*')
      .limit(5);

    if (error) {
      console.error('❌ Error fetching pages:', error);
      return;
    }

    if (samplePages && samplePages.length > 0) {
      console.log('✅ Sample pages data:');
      console.log('📋 Available columns:', Object.keys(samplePages[0]).join(', '));
      console.log('\n📄 Sample rows:');
      
      samplePages.forEach((page, index) => {
        console.log(`\n${index + 1}. Page:`, JSON.stringify(page, null, 2));
      });
    } else {
      console.log('📭 No pages found in the table');
    }

  } catch (error) {
    console.error('❌ Error inspecting pages table:', error.message);
  }
}

// Run the script
inspectPagesTable().catch(console.error);
