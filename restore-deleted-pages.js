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

// Pages that were deleted and should be restored
const pagesToRestore = [
  // Document Control duplicates (14 pages deleted)
  { page_prefix: '00900', page_name: 'Document Control', page_slug: 'document-control' },
  { page_prefix: '00900', page_name: 'Document Control', page_slug: 'document-control' },
  { page_prefix: '00900', page_name: 'Document Control', page_slug: 'document-control' },
  { page_prefix: '00900', page_name: 'Document Control', page_slug: 'document-control' },
  { page_prefix: '00900', page_name: 'Document Control', page_slug: 'document-control' },
  { page_prefix: '00900', page_name: 'Document Control', page_slug: 'document-control' },
  { page_prefix: '00900', page_name: 'Document Control', page_slug: 'document-control' },
  { page_prefix: '00900', page_name: 'Document Control', page_slug: 'document-control' },
  { page_prefix: '00900', page_name: 'Document Control', page_slug: 'document-control' },
  { page_prefix: '00900', page_name: 'Document Control', page_slug: 'document-control' },
  { page_prefix: '00900', page_name: 'Document Control', page_slug: 'document-control' },
  { page_prefix: '00900', page_name: 'Document Control', page_slug: 'document-control' },
  { page_prefix: '00900', page_name: 'Document Control', page_slug: 'document-control' },
  { page_prefix: '00900', page_name: 'Document Control', page_slug: 'document-control' },

  // Email Management duplicates (15 pages deleted)
  { page_prefix: '03010', page_name: 'Email Management', page_slug: 'email-management' },
  { page_prefix: '03010', page_name: 'Email Management', page_slug: 'email-management' },
  { page_prefix: '03010', page_name: 'Email Management', page_slug: 'email-management' },
  { page_prefix: '03010', page_name: 'Email Management', page_slug: 'email-management' },
  { page_prefix: '03010', page_name: 'Email Management', page_slug: 'email-management' },
  { page_prefix: '03010', page_name: 'Email Management', page_slug: 'email-management' },
  { page_prefix: '03010', page_name: 'Email Management', page_slug: 'email-management' },
  { page_prefix: '03010', page_name: 'Email Management', page_slug: 'email-management' },
  { page_prefix: '03010', page_name: 'Email Management', page_slug: 'email-management' },
  { page_prefix: '03010', page_name: 'Email Management', page_slug: 'email-management' },
  { page_prefix: '03010', page_name: 'Email Management', page_slug: 'email-management' },
  { page_prefix: '03010', page_name: 'Email Management', page_slug: 'email-management' },
  { page_prefix: '03010', page_name: 'Email Management', page_slug: 'email-management' },
  { page_prefix: '03010', page_name: 'Email Management', page_slug: 'email-management' },
  { page_prefix: '03010', page_name: 'Email Management', page_slug: 'email-management' }
];

async function restoreDeletedPages() {
  console.log('=== RESTORING DELETED PAGES ===\n');
  console.log(`Target Organization: EPCM (${EPCM_ORG_ID})`);
  console.log(`Pages to restore: ${pagesToRestore.length}`);
  console.log('');

  console.log('🔄 Restoring pages...');

  let restored = 0;
  let errors = 0;

  for (const pageData of pagesToRestore) {
    try {
      const { data, error } = await supabase
        .from('pages')
        .insert([
          {
            page_prefix: pageData.page_prefix,
            page_name: pageData.page_name,
            page_slug: pageData.page_slug,
            organisation_id: EPCM_ORG_ID,
            organisation_name: 'Organizations - EPCM',
            sector_id: '02477804-5d5b-416f-9068-33db504807b9',
            sector_name: 'Judicial',
            is_active: false,
            hierarchy_level: 0,
            is_standard_link: true,
            display_order: parseInt(pageData.page_prefix) || 0
          }
        ])
        .select();

      if (error) {
        console.error(`❌ Error restoring ${pageData.page_name}:`, error.message);
        errors++;
      } else {
        console.log(`✅ Restored: ${pageData.page_name} (${pageData.page_prefix})`);
        restored++;
      }
    } catch (error) {
      console.error(`❌ Unexpected error restoring ${pageData.page_name}:`, error);
      errors++;
    }
  }

  console.log(`\n🎉 Restoration complete!`);
  console.log(`✅ Successfully restored: ${restored} pages`);
  console.log(`❌ Errors: ${errors} pages`);

  // Verify final count
  const { count: finalCount, error: countError } = await supabase
    .from('pages')
    .select('*', { count: 'exact', head: true })
    .eq('organisation_id', EPCM_ORG_ID);

  if (countError) {
    console.error('❌ Error getting final count:', countError);
  } else {
    console.log(`📊 EPCM organization now has ${finalCount} pages`);
  }

  // Check current duplicates
  console.log('\n🔍 Checking current duplicate status...');

  const { data: currentPages, error: pagesError } = await supabase
    .from('pages')
    .select('page_name, COUNT(*)')
    .eq('organisation_id', EPCM_ORG_ID)
    .group('page_name')
    .order('page_name');

  if (pagesError) {
    console.error('❌ Error checking duplicates:', pagesError);
  } else {
    console.log('\n📋 Current page counts:');
    currentPages.forEach(page => {
      const status = parseInt(page.count) > 1 ? '🔴 DUPLICATE' : '✅ UNIQUE';
      console.log(`   ${status}: ${page.page_name} (${page.count})`);
    });
  }
}

// Run the restoration
restoreDeletedPages().catch(error => {
  console.error('❌ Unexpected error:', error);
  process.exit(1);
});
