/**
 * Script to import sample prompts data into Supabase
 * Usage: node server/scripts/import-sample-prompts.js
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

// Load environment variables
dotenv.config();

// Load sample data
const sampleDataPath = path.join(process.cwd(), 'server', 'scripts', 'sample-prompts-data.json');
const samplePrompts = JSON.parse(fs.readFileSync(sampleDataPath, 'utf8'));

// Supabase configuration
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Error: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in environment variables');
  process.exit(1);
}

// Create Supabase client
const supabase = createClient(supabaseUrl, supabaseKey);

async function importSamplePrompts() {
  console.log('Starting sample prompts import...');
  console.log(`Found ${samplePrompts.length} prompts to import`);

  let successCount = 0;
  let errorCount = 0;

  for (const prompt of samplePrompts) {
    try {
      // Add timestamps
      const now = new Date().toISOString();
      const promptWithTimestamps = {
        ...prompt,
        created_at: now,
        updated_at: now
      };

      // Insert prompt
      const { data, error } = await supabase
        .from('prompts')
        .insert(promptWithTimestamps)
        .select();

      if (error) {
        console.error(`Error importing prompt "${prompt.name}":`, error.message);
        errorCount++;
      } else {
        console.log(`✓ Imported prompt: ${prompt.name}`);
        successCount++;
      }
    } catch (error) {
      console.error(`Error importing prompt "${prompt.name}":`, error.message);
      errorCount++;
    }
  }

  console.log('\nImport completed!');
  console.log(`Successfully imported: ${successCount}`);
  console.log(`Failed to import: ${errorCount}`);
  console.log(`Total processed: ${samplePrompts.length}`);

  if (errorCount > 0) {
    process.exit(1);
  }
}

// Run the script if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  importSamplePrompts();
}

export default importSamplePrompts;
