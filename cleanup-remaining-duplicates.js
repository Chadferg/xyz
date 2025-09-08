import { config } from 'dotenv';
import { createClient } from '@supabase/supabase-js';

// Load environment variables
config({ path: '.env' });

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_KEY) {
  console.error('❌ Missing required environment variables');
  process.exit(1);
}

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

// EPCM Organization ID
const EPCM_ORG_ID = '90cd635a-380f-4586-a3b7-a09103b6df94';

async function cleanupRemainingDuplicates() {
  console.log('=== CLEANUP REMAINING EPCM DUPLICATES ===\n');

  // Get all EPCM pages
  const { data: allPages, error } = await supabase
    .from('pages')
    .select('*')
    .eq('organisation_id', EPCM_ORG_ID);

  if (error) {
    console.error('❌ Error fetching EPCM pages:', error);
    return;
  }

  console.log(`📊 Found ${allPages.length} pages in EPCM organization`);

  // Find duplicates by page_name
  const nameCounts = new Map();
  allPages.forEach(page => {
    const name = page.page_name?.toLowerCase().trim();
    if (name) {
      if (!nameCounts.has(name)) {
        nameCounts.set(name, []);
      }
      nameCounts.get(name).push(page);
    }
  });

  // Get duplicate groups
  const duplicateGroups = Array.from(nameCounts.entries())
    .filter(([name, pages]) => pages.length > 1)
    .map(([name, pages]) => pages);

  console.log(`🔍 Found ${duplicateGroups.length} duplicate groups`);

  if (duplicateGroups.length === 0) {
    console.log('✅ No duplicates found!');
    return;
  }

  // Collect pages to delete (all except the first/earliest in each group)
  const pagesToDelete = [];
  let totalToDelete = 0;

  console.log('\n🗑️ DUPLICATES TO CLEAN UP:');
  duplicateGroups.forEach((pages, groupIndex) => {
    // Sort by creation date (earliest first)
    pages.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

    const pageName = pages[0].page_name;
    const keepPage = pages[0];
    const deletePages = pages.slice(1);

    console.log(`\n--- Group ${groupIndex + 1}: "${pageName}" ---`);
    console.log(`   ✅ KEEP: ${keepPage.page_id} (Created: ${keepPage.created_at})`);

    deletePages.forEach(page => {
      console.log(`   🗑️ DELETE: ${page.page_id} (Created: ${page.created_at})`);
    });

    pagesToDelete.push(...deletePages);
    totalToDelete += deletePages.length;
  });

  console.log(`\n📈 Total pages to delete: ${totalToDelete}`);

  if (totalToDelete === 0) {
    console.log('✅ No duplicates to clean up!');
    return;
  }

  // Perform deletion
  console.log('\n🔄 Starting cleanup...');

  let deleted = 0;
  const BATCH_SIZE = 5;

  for (let i = 0; i < pagesToDelete.length; i += BATCH_SIZE) {
    const batch = pagesToDelete.slice(i, i + BATCH_SIZE);
    const pageIds = batch.map(p => p.page_id);

    console.log(`Deleting batch ${Math.floor(i/BATCH_SIZE) + 1}: ${pageIds.length} pages`);

    const { error: deleteError } = await supabase
      .from('pages')
      .delete()
      .in('page_id', pageIds);

    if (deleteError) {
      console.error(`❌ Error deleting batch:`, deleteError);
    } else {
      deleted += pageIds.length;
      console.log(`✅ Deleted ${pageIds.length} pages`);
    }
  }

  console.log(`\n🎉 Cleanup complete! Deleted ${deleted} duplicate pages`);

  // Verify cleanup
  const { count: finalCount, error: countError } = await supabase
    .from('pages')
    .select('*', { count: 'exact', head: true })
    .eq('organisation_id', EPCM_ORG_ID);

  if (countError) {
    console.error('❌ Error verifying final count:', countError);
  } else {
    console.log(`📊 EPCM organization now has ${finalCount} pages`);
    console.log(`📈 Total cleaned: ${allPages.length} → ${finalCount} (${allPages.length - finalCount} duplicates removed)`);
  }

  // Final verification - check for remaining duplicates
  const { data: finalPages, error: finalError } = await supabase
    .from('pages')
    .select('page_name')
    .eq('organisation_id', EPCM_ORG_ID);

  if (finalError) {
    console.error('❌ Error verifying final state:', finalError);
  } else {
    const finalNameCounts = new Map();
    finalPages.forEach(page => {
      const name = page.page_name?.toLowerCase().trim();
      if (name) {
        finalNameCounts.set(name, (finalNameCounts.get(name) || 0) + 1);
      }
    });

    const remainingDuplicates = Array.from(finalNameCounts.values()).filter(count => count > 1).length;

    if (remainingDuplicates === 0) {
      console.log('\n✅ SUCCESS: No duplicate page names remaining in EPCM organization');
    } else {
      console.log(`\n⚠️ WARNING: ${remainingDuplicates} duplicate groups still remain`);
    }
  }

  return { originalCount: allPages.length, finalCount, deleted };
}

// Run the cleanup
cleanupRemainingDuplicates().catch(error => {
  console.error('❌ Cleanup error:', error);
  process.exit(1);
});
