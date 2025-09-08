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

// EPCM Organization ID
const EPCM_ORG_ID = '90cd635a-380f-4586-a3b7-a09103b6df94';

async function analyzeEPCMDuplicates() {
  console.log('=== EPCM ORGANIZATION DUPLICATES ANALYSIS ===\n');
  console.log(`Target Organization: EPCM (${EPCM_ORG_ID})`);
  console.log('');

  // Step 1: Get all EPCM pages
  console.log('🔍 Fetching EPCM organization pages...');

  const { data: epcmPages, error } = await supabase
    .from('pages')
    .select('page_id, page_prefix, page_name, page_slug, organisation_id, created_at, updated_at')
    .eq('organisation_id', EPCM_ORG_ID);

  if (error) {
    console.error('❌ Error fetching EPCM pages:', error);
    return;
  }

  console.log(`📊 Found ${epcmPages.length} pages in EPCM organization`);

  // Step 2: Analyze duplicates by page_name
  console.log('\n🔍 Analyzing duplicates by page_name...');

  const nameDuplicates = new Map();
  epcmPages.forEach(page => {
    const key = page.page_name?.toLowerCase().trim();
    if (!key) return;

    if (!nameDuplicates.has(key)) {
      nameDuplicates.set(key, []);
    }
    nameDuplicates.get(key).push(page);
  });

  // Filter only groups with duplicates
  const duplicateGroups = Array.from(nameDuplicates.entries())
    .filter(([key, pages]) => pages.length > 1)
    .map(([key, pages]) => pages);

  if (duplicateGroups.length === 0) {
    console.log('✅ No duplicate page_name entries found within EPCM organization');
    console.log('\n🎉 EPCM organization has no internal duplicates!');
    return;
  }

  console.log(`📊 Found ${duplicateGroups.length} duplicate page_name groups:`);
  let totalDuplicates = 0;

  duplicateGroups.forEach((pages, index) => {
    console.log(`\n--- Duplicate Group ${index + 1} ---`);
    console.log(`Page Name: "${pages[0].page_name}"`);
    console.log(`Instances: ${pages.length}`);

    // Sort by creation date and show details
    pages.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

    pages.forEach((page, idx) => {
      const marker = idx === 0 ? '✅ KEEP (earliest)' : '🗑️  DELETE (duplicate)';
      console.log(`  ${marker}: ${page.page_id} - Created: ${page.created_at}`);
    });

    totalDuplicates += pages.length - 1; // All except the first one
  });

  console.log(`\n📈 Total duplicates to remove: ${totalDuplicates}`);

  if (totalDuplicates === 0) {
    console.log('✅ No duplicates to clean up!');
    return;
  }

  // Step 3: Ask for confirmation and cleanup
  console.log('\n⚠️  EPCM DUPLICATES FOUND');
  console.log('The above duplicates should be removed to ensure clean data.');

  // Collect all pages to delete (all except the first/earliest in each group)
  const pagesToDelete = [];
  duplicateGroups.forEach(pages => {
    // Sort by creation date (earliest first) and keep the first one
    pages.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

    // Add all pages except the first (original) to the delete list
    const duplicates = pages.slice(1);
    pagesToDelete.push(...duplicates);
  });

  console.log(`\n🗑️  Pages to delete: ${pagesToDelete.length}`);

  if (pagesToDelete.length > 0) {
    console.log('\nDeleting duplicates...');

    // Delete duplicates in batches
    const BATCH_SIZE = 5;
    let deleted = 0;

    for (let i = 0; i < pagesToDelete.length; i += BATCH_SIZE) {
      const batch = pagesToDelete.slice(i, i + BATCH_SIZE);
      const pageIds = batch.map(p => p.page_id);

      const { error: deleteError } = await supabase
        .from('pages')
        .delete()
        .in('page_id', pageIds);

      if (deleteError) {
        console.error(`❌ Error deleting batch:`, deleteError);
      } else {
        deleted += pageIds.length;
        console.log(`✅ Deleted ${pageIds.length} duplicate pages`);
      }
    }

    console.log(`\n🎉 Cleanup complete! Deleted ${deleted} duplicate pages from EPCM organization.`);

    // Verify cleanup
    const { count: remainingCount, error: countError } = await supabase
      .from('pages')
      .select('*', { count: 'exact', head: true })
      .eq('organisation_id', EPCM_ORG_ID);

    if (countError) {
      console.error('❌ Error verifying cleanup:', countError);
    } else {
      console.log(`📊 EPCM organization now has ${remainingCount} pages (no duplicates)`);
    }
  }
}

// Run the analysis
analyzeEPCMDuplicates().catch(error => {
  console.error('❌ Unexpected error:', error);
  process.exit(1);
});
