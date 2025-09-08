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

async function cleanupOrphanedContracts() {
  console.log('=== CLEANUP ORPHANED CONTRACTS POST AWARD ===\n');

  // Find the orphaned record (null organization)
  const { data: orphanedContracts, error } = await supabase
    .from('pages')
    .select('*')
    .ilike('page_name', '%contracts%post%award%')
    .is('organisation_id', null);

  if (error) {
    console.error('❌ Error finding orphaned records:', error);
    return;
  }

  console.log(`📊 Found ${orphanedContracts.length} orphaned "Contracts Post Award" records\n`);

  if (orphanedContracts.length === 0) {
    console.log('✅ No orphaned records found');
    return;
  }

  // List orphaned records
  console.log('🗑️ ORPHANED RECORDS TO DELETE:');
  orphanedContracts.forEach(page => {
    console.log(`- ${page.page_id}: "${page.page_name}" - No organization association`);
  });

  // Delete orphaned records
  console.log('\n🔄 DELETING ORPHANED RECORDS...');

  const orphanedIds = orphanedContracts.map(p => p.page_id);

  const { error: deleteError } = await supabase
    .from('pages')
    .delete()
    .in('page_id', orphanedIds);

  if (deleteError) {
    console.error('❌ Error deleting orphaned records:', deleteError);
  } else {
    console.log(`✅ Successfully deleted ${orphanedIds.length} orphaned records`);
  }

  // Verify cleanup
  console.log('\n🔍 VERIFYING CLEANUP...');

  const { data: remainingContracts, error: verifyError } = await supabase
    .from('pages')
    .select('*')
    .ilike('page_name', '%contracts%post%award%');

  if (verifyError) {
    console.error('❌ Error verifying cleanup:', verifyError);
  } else {
    console.log(`📊 Remaining "Contracts Post Award" pages: ${remainingContracts.length}`);

    if (remainingContracts.length > 0) {
      console.log('\n✅ REMAINING LEGITIMATE RECORDS:');
      remainingContracts.forEach(page => {
        console.log(`- ${page.page_id}: Org: ${page.organisation_id || 'NONE'} (${page.organisation_name || 'N/A'})`);
      });
    } else {
      console.log('⚠️  WARNING: No "Contracts Post Award" pages remaining!');
    }
  }
}

// Run the cleanup
cleanupOrphanedContracts().catch(error => {
  console.error('❌ Cleanup error:', error);
  process.exit(1);
});
