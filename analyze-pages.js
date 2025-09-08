import { config } from 'dotenv';
import { createClient } from '@supabase/supabase-js';

// Load environment variables
config({ path: '.env' });

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_KEY) {
  console.error('❌ Missing required environment variables: SUPABASE_URL and/or SUPABASE_SERVICE_KEY');
  process.exit(1);
}

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function analyzePagesStructure() {
  console.log('=== PAGES TABLE STRUCTURE ANALYSIS ===\n');

  // Check if pages table exists and get structure
  const { data: pages, error } = await supabase
    .from('pages')
    .select('*')
    .limit(1);

  if (error) {
    console.error('❌ Error:', error.message);
    return;
  }

  if (!pages || pages.length === 0) {
    console.log('No data in pages table');
    return;
  }

  const page = pages[0];
  console.log('📊 Available fields:');
  console.log('Full schema:', Object.keys(page));

  // Now let's get full details
  const { data: fullPages, error: error2 } = await supabase
    .from('pages')
    .select('*')
    .limit(3);

  if (error2) {
    console.error('❌ Error getting full pages:', error2.message);
    return;
  }

  console.log('\n📋 Sample records with full data:');
  fullPages.forEach((p, i) => {
    console.log(`\n--- Record ${i + 1} ---`);
    Object.entries(p).forEach(([key, value]) => {
      if (value !== null) {
        console.log(`${key}: ${value}`);
      }
    });
  });

  // Check timestamp fields
  const hasCreatedAt = fullPages.some(p => p.created_at);
  const hasUpdatedAt = fullPages.some(p => p.updated_at);
  const hasOtherTimestamp = fullPages.some(p => p.timestamp || p.date_created || p.timestamp_created);

  console.log('\n⏰ Timestamp field analysis:');
  console.log(`created_at: ${hasCreatedAt ? '✅' : '❌'}`);
  console.log(`updated_at: ${hasUpdatedAt ? '✅' : '❌'}`);
  console.log(`Other timestamp: ${hasOtherTimestamp ? '✅' : '❌'}`);

  if (hasCreatedAt) {
    console.log('\n📅 First record created_at:', fullPages[0].created_at);
  }
}

// Run the analysis
analyzePagesStructure().catch(error => {
  console.error('❌ Unexpected error:', error);
  process.exit(1);
});
