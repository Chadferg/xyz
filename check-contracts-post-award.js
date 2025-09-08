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

// Check Contracts Post Award duplicates
async function checkContractsPostAward() {
  console.log('=== CONTRACTS POST AWARD ANALYSIS ===\n');

  // Find all pages with Contracts Post Award name
  const { data: allContractsPostAward, error } = await supabase
    .from('pages')
    .select('*')
    .ilike('page_name', '%contracts%post%award%');

  if (error) {
    console.error('❌ Error fetching pages:', error);
    return;
  }

  console.log(`📊 Found ${allContractsPostAward.length} pages matching "Contracts Post Award"\n`);

  // Group by exact page name
  const contractsGroups = {};
  allContractsPostAward.forEach(page => {
    const name = page.page_name.toLowerCase().trim();
    if (!contractsGroups[name]) {
      contractsGroups[name] = [];
    }
    contractsGroups[name].push(page);
  });

  // Analyze each group
  Object.entries(contractsGroups).forEach(([name, pages]) => {
    console.log(`--- "${pages[0].page_name}" (${pages.length} instances) ---`);
    pages.forEach(page => {
      console.log(`- ${page.page_id}: Org: ${page.organisation_id}, Created: ${page.created_at}`);
    });
    console.log('');
  });

  // Check specifically in EPCM organization
  console.log('🔍 CHECKING EPCM ORGANIZATION SPECIFICALLY...\n');

  const { data: epcmContracts, error: epcmError } = await supabase
    .from('pages')
    .select('*')
    .eq('organisation_id', '90cd635a-380f-4586-a3b7-a09103b6df94')
    .ilike('page_name', '%contracts%post%award%');

  if (epcmError) {
    console.error('❌ Error fetching EPCM pages:', epcmError);
    return;
  }

  console.log(`📊 EPCM Contracts Post Award pages: ${epcmContracts.length}`);

  if (epcmContracts.length > 1) {
    console.log('\n🛑 DUPLICATES FOUND IN EPCM:');
    epcmContracts.forEach(page => {
      console.log(`- ${page.page_id}: Created: ${page.created_at}`);
    });

    // Ask to clean up
    console.log('\n💡 CLEANUP NEEDED: Keep earliest, delete others');

    // Sort by creation date and identify duplicates
    const sorted = epcmContracts.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

    console.log('\n--- CLEANUP PLAN ---');
    console.log(`✅ KEEP: ${sorted[0].page_id} (Created: ${sorted[0].created_at})`);

    const toDelete = sorted.slice(1);
    toDelete.forEach(page => {
      console.log(`🗑️ DELETE: ${page.page_id} (Created: ${page.created_at})`);
    });

    // Perform cleanup
    console.log('\n🔄 PERFORMING CLEANUP...');

    const pageIdsToDelete = toDelete.map(p => p.page_id);

    const { error: deleteError } = await supabase
      .from('pages')
      .delete()
      .in('page_id', pageIdsToDelete);

    if (deleteError) {
      console.error('❌ Error deleting duplicates:', deleteError);
    } else {
      console.log(`✅ Deleted ${pageIdsToDelete.length} duplicate pages`);
    }

    // Verify cleanup
    const { data: verifyData, error: verifyError } = await supabase
      .from('pages')
      .select('*')
      .eq('organisation_id', '90cd635a-380f-4586-a3b7-a09103b6df94')
      .ilike('page_name', '%contracts%post%award%');

    if (verifyError) {
      console.error('❌ Error verifying cleanup:', verifyError);
    } else {
      console.log(`\n✅ VERIFICATION: ${verifyData.length} Contracts Post Award pages remaining in EPCM`);
    }

  } else if (epcmContracts.length === 1) {
    console.log('✅ NO DUPLICATES: Only 1 Contracts Post Award page in EPCM');
  } else {
    console.log('❌ NONE FOUND: No Contracts Post Award pages in EPCM');
  }
}

// Run the check
checkContractsPostAward().catch(error => {
  console.error('❌ Analysis error:', error);
  process.exit(1);
});
