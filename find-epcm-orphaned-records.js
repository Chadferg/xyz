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

async function findEPCMOrphanedRecords() {
  console.log('=== FINDING EPCM ORPHANED RECORDS ===\n');

  // Find all pages with null organization_id (orphaned)
  const { data: orphanedPages, error } = await supabase
    .from('pages')
    .select('*')
    .is('organisation_id', null);

  if (error) {
    console.error('❌ Error finding orphaned records:', error);
    return;
  }

  console.log(`📊 Found ${orphanedPages.length} orphaned pages (null organisation_id)\n`);

  if (orphanedPages.length === 0) {
    console.log('✅ No orphaned records found');
    return;
  }

  // Analyze orphaned records
  console.log('🔍 ANALYZING ORPHANED RECORDS:\n');

  const orphanedAnalysis = {};

  orphanedPages.forEach(page => {
    const name = page.page_name || 'NO_NAME';
    if (!orphanedAnalysis[name]) {
      orphanedAnalysis[name] = [];
    }
    orphanedAnalysis[name].push(page);
  });

  let totalOrphaned = 0;

  Object.entries(orphanedAnalysis).forEach(([name, pages]) => {
    console.log(`📋 "${name}": ${pages.length} orphaned records`);
    pages.forEach(page => {
      console.log(`   - ${page.page_id}: Created ${page.created_at}`);
      if (page.page_slug) {
        console.log(`     Slug: ${page.page_slug}`);
      }
    });
    totalOrphaned += pages.length;
    console.log('');
  });

  console.log(`📈 TOTAL ORPHANED RECORDS: ${totalOrphaned}`);

  // Get legitimate EPCM records to compare
  const { data: epcmPages, error: epcmError } = await supabase
    .from('pages')
    .select('page_name, page_id')
    .eq('organisation_id', EPCM_ORG_ID);

  if (epcmError) {
    console.error('❌ Error getting EPCM records:', epcmError);
    return;
  }

  console.log(`📊 TOTAL EPCM RECORDS: ${epcmPages.length}\n`);

  // Check for conflicts between orphaned and legitimate EPCM records
  console.log('🔍 CHECKING FOR NAME CONFLICTS...\n');

  const legitimateNames = new Set(epcmPages.map(p => p.page_name?.toLowerCase().trim()));

  Object.entries(orphanedAnalysis).forEach(([name, pages]) => {
    const cleanName = name?.toLowerCase().trim();
    if (legitimateNames.has(cleanName)) {
      console.log(`⚠️  CONFLICT: "${name}" exists in both:`);
      console.log(`   - ORPHANED: ${pages.length} records`);
      const legitimateMatch = epcmPages.find(p => p.page_name?.toLowerCase().trim() === cleanName);
      console.log(`   - EPCM LEGITIMATE: 1 record (${legitimateMatch.page_id})`);
      console.log('');
    }
  });

  return { orphanedPages, totalOrphaned };
}

// Helper function to clean up orphaned records
async function cleanupOrphanedRecords() {
  console.log('\n🗑️ CLEANUP ORPHANED RECORDS\n');

  const result = await findEPCMOrphanedRecords();
  if (!result || result.totalOrphaned === 0) {
    console.log('✅ No orphaned records to clean up');
    return;
  }

  const { orphanedPages } = result;

  // Get user confirmation
  console.log(`Found ${orphanedPages.length} orphaned records to delete.`);
  console.log('These records have null organisation_id values.\n');

  // Delete orphaned records
  const orphanedIds = orphanedPages.map(p => p.page_id);

  console.log('Deleting orphaned records...');

  const { error: deleteError } = await supabase
    .from('pages')
    .delete()
    .in('page_id', orphanedIds);

  if (deleteError) {
    console.error('❌ Error deleting orphaned records:', deleteError);
    return;
  }

  console.log(`✅ Successfully deleted ${orphanedIds.length} orphaned records`);

  // Verify cleanup
  const { data: remaining, error: verifyError } = await supabase
    .from('pages')
    .select('page_name')
    .eq('organisation_id', EPCM_ORG_ID);

  if (verifyError) {
    console.error('❌ Error verifying cleanup:', verifyError);
  } else {
    console.log(`📊 EPCM records after cleanup: ${remaining.length}`);
  }
}

// Check if this is being run as cleanup
if (process.argv.includes('cleanup')) {
  cleanupOrphanedRecords().catch(error => {
    console.error('❌ Cleanup error:', error);
    process.exit(1);
  });
} else {
  findEPCMOrphanedRecords().catch(error => {
    console.error('❌ Analysis error:', error);
    process.exit(1);
  });
}
