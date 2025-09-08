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

async function cleanupDuplicatePages() {
  console.log('=== PAGES DUPLICATES CLEANUP ===\n');

  // Step 1: Get all pages to find duplicates
  console.log('🔍 Loading all pages to find duplicates...');

  const { data: allPages, error: pagesError } = await supabase
    .from('pages')
    .select('page_id, page_prefix, organisation_id');

  if (pagesError) {
    console.error('❌ Error loading pages:', pagesError);
    return;
  }

  console.log(`📊 Loaded ${allPages.length} total pages`);

// Step 2: Find duplicates and get their creation timestamps
console.log('🕐 Getting creation timestamps for duplicate identification...');

const duplicatesMap = new Map();
allPages.forEach(page => {
  const key = `${page.page_prefix}_${page.organisation_id}`;
  if (!duplicatesMap.has(key)) {
    duplicatesMap.set(key, []);
  }
  duplicatesMap.get(key).push(page);
});

// Filter only groups with duplicates and get their full data including timestamps
const duplicateGroups = [];
for (const [key, pages] of duplicatesMap) {
  if (pages.length > 1) {
    const [page_prefix, organisation_id] = key.split('_');
    const pageIds = pages.map(p => p.page_id);

    // Get full details including timestamps
    const { data: fullPages, error } = await supabase
      .from('pages')
      .select('page_id, page_prefix, organisation_id, page_name, created_at, updated_at')
      .in('page_id', pageIds);

    if (error) {
      console.error(`❌ Error getting timestamps for ${key}:`, error);
      continue;
    }

    duplicateGroups.push({
      page_prefix,
      organisation_id,
      pages: fullPages.sort((a, b) => new Date(a.created_at) - new Date(b.created_at)), // Sort by earliest creation date
      count: fullPages.length
    });
  }
}

  if (duplicateGroups.length === 0) {
    console.log('✅ No duplicates found!');
    console.log(`📋 Total unique pages: ${allPages.length}`);
    return;
  }

  console.log(`📊 Found ${duplicateGroups.length} duplicate groups:`);
  let totalDuplicates = 0;

  duplicateGroups.forEach((group, index) => {
    console.log(`   ${index + 1}. page_prefix: ${group.page_prefix}, organisation_id: ${group.organisation_id}, count: ${group.count}`);

    // Pages are already sorted by created_at (earliest first)
    const originalPage = group.pages[0]; // The oldest (original)
    const duplicates = group.pages.slice(1);

    console.log(`      ✅ ORIGINAL (keeping): page_id ${originalPage.page_id} - ${originalPage.page_name} - created ${originalPage.created_at}`);
    console.log(`      🗑️  DUPLICATES (deleting): ${duplicates.map(p => `page_id ${p.page_id} (${p.created_at})`).join(', ')}`);

    totalDuplicates += group.pages.length - 1;
  });

  console.log(`\n📈 Total duplicates to remove: ${totalDuplicates}`);

  if (totalDuplicates === 0) {
    console.log('✅ No duplicates to clean up!');
    return;
  }

  // Collect all pages to delete
  const pagesToDelete = [];
  duplicateGroups.forEach(group => {
    const toDelete = group.pages.slice(1); // All except the first (lowest ID)
    pagesToDelete.push(...toDelete);
  });

  // Step 3: Confirm deletion
  console.log('\n⚠️  PRESS ENTER TO CONFIRM DELETION OR CTRL+C TO CANCEL...');
  process.stdin.once('data', async () => {
    console.log('🚀 Starting deletion process...');

    // Step 4: Delete duplicates in batches
    const BATCH_SIZE = 10;
    let deleted = 0;
    let errors = 0;

    for (let i = 0; i < pagesToDelete.length; i += BATCH_SIZE) {
      const batch = pagesToDelete.slice(i, i + BATCH_SIZE);
      const pageIds = batch.map(p => p.page_id);

      const { error: deleteError } = await supabase
        .from('pages')
        .delete()
        .in('page_id', pageIds);

      if (deleteError) {
        console.error(`❌ Error deleting batch ${Math.floor(i/BATCH_SIZE) + 1}:`, deleteError);
        errors++;
      } else {
        deleted += pageIds.length;
        console.log(`✅ Deleted batch ${Math.floor(i/BATCH_SIZE) + 1}: ${pageIds.length} records`);
      }
    }

    console.log(`\n🎉 Cleanup complete! Deleted ${deleted} duplicate records.`);

    if (errors > 0) {
      console.log(`⚠️  ${errors} batches had errors during deletion.`);
    }

    // Step 5: Verify cleanup
    const { count: remainingCount, error: countError } = await supabase
      .from('pages')
      .select('*', { count: 'exact', head: true });

    if (countError) {
      console.error('❌ Error getting final count:', countError);
    } else {
      console.log(`📋 Final pages count: ${remainingCount}`);
      console.log(`📋 Reduction: ${allPages.length - remainingCount} duplicates removed`);
      console.log(`📋 Original: ${allPages.length}, Remaining: ${remainingCount}`);
    }

    process.exit(0);
  });
}

// Run the cleanup function
cleanupDuplicatePages().catch(error => {
  console.error('❌ Unexpected error:', error);
  process.exit(1);
});
