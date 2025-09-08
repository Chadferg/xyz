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

  // Get sample pages to understand the structure
  console.log('🔍 Getting sample pages to understand structure...');

  const { data: samplePages, error } = await supabase
    .from('pages')
    .select('*')
    .limit(5);

  if (error) {
    console.error('❌ Error fetching sample pages:', error);
    return;
  }

  if (!samplePages || samplePages.length === 0) {
    console.log('No pages found in the table.');
    return;
  }

  console.log('📊 Available columns in pages table:');
  Object.keys(samplePages[0]).forEach(column => {
    console.log(`  - ${column}: ${typeof samplePages[0][column]} (${samplePages[0][column]})`);
  });

  console.log('\n📋 Sample records:');
  samplePages.forEach((page, index) => {
    console.log(`\n--- Record ${index + 1} ---`);
    console.log(`page_id: ${page.page_id}`);
    console.log(`page_prefix: ${page.page_prefix}`);
    console.log(`organisation_id: ${page.organisation_id}`);
    console.log(`page_name: ${page.page_name || 'N/A'}`);
    console.log(`created_at: ${page.created_at || 'N/A'}`);
    console.log(`updated_at: ${page.updated_at || 'N/A'}`);
    // Show any other potentially useful fields
    Object.keys(page).forEach(key => {
      if (!['page_id', 'page_prefix', 'organisation_id', 'page_name', 'created_at', 'updated_at'].includes(key) && page[key] !== null) {
        console.log(`${key}: ${page[key]}`);
      }
    });
  });

  // Check for duplicate identification criteria
  console.log('\n🔍 Checking for duplicate identification criteria...');

  const hasCreatedAt = samplePages.some(page => page.created_at !== undefined && page.created_at !== null);
  const hasUpdatedAt = samplePages.some(page => page.updated_at !== undefined && page.updated_at !== null);

  console.log(`Created At field: ${hasCreatedAt ? '✅ Available' : '❌ Not available'}`);
  console.log(`Updated At field: ${hasUpdatedAt ? '✅ Available' : '❌ Not available'}`);

  // Get some statistics
  const { data: allPages, error: countError } = await supabase
    .from('pages')
    .select('page_prefix, organisation_id, COUNT(*)')
    .group('page_prefix, organisation_id');

  if (countError) {
    console.error('❌ Error getting page counts:', countError);
    return;
  }

  const duplicateGroups = allPages.filter(group => parseInt(group.count) > 1);
  console.log(`\n📊 Total unique page combinations: ${allPages.length}`);
  console.log(`📊 Total duplicate groups: ${duplicateGroups.length}`);

  if (duplicateGroups.length > 0) {
    console.log('\n📋 Duplicate groups:');
    duplicateGroups.forEach((dup, index) => {
      console.log(`   ${index + 1}. ${dup.page_prefix} (org: ${dup.organisation_id}) - ${dup.count} instances`);
    });
  }

  console.log('\n✅ Analysis complete. Use this information to determine the best duplicate removal strategy.');
}

// Run the analysis
analyzePagesStructure().catch(error => {
  console.error('❌ Unexpected error:', error);
  process.exit(1);
});
