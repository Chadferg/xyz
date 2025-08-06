#!/usr/bin/env node

/**
 * Script to debug modal paths in the database
 */

const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '.env') });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function debugModalPaths() {
  console.log('🔍 Fetching modal configurations...');
  
  try {
    const { data: modals, error } = await supabase
      .from('modal_configurations')
      .select('*');
    
    if (error) {
      console.error('❌ Error fetching modals:', error);
      return;
    }
    
    console.log(`📄 Found ${modals.length} modal configurations`);
    
    for (const modal of modals) {
      console.log(`Modal object:`, modal);
      console.log('');
    }
    
  } catch (error) {
    console.error('❌ Error fetching modal paths:', error);
  }
}

// Main execution
debugModalPaths();
