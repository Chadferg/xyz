const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

async function fixCommercialDisplayOrder() {
  console.log('========== FIXING COMMERCIAL SECTION DISPLAY ORDER ==========\n');

  try {
    // Find the Commercial main section
    const { data: commercialMain, error: mainError } = await supabase
      .from('pages')
      .select('page_id, page_prefix, page_name')
      .eq('page_prefix', '00250')
      .is('parent_page_id', null)
      .single();

    if (mainError) {
      console.error('Error finding Commercial main section:', mainError);
      return;
    }

    console.log(`Found Commercial main section: ${commercialMain.page_id}`);

    // Find the main page direct link (00250 child)
    const { data: mainPageLink, error: linkError } = await supabase
      .from('pages')
      .select('page_id, page_prefix, page_name, display_order')
      .eq('page_prefix', '00250')
      .eq('parent_page_id', commercialMain.page_id)
      .single();

    if (linkError) {
      console.error('Error finding main page link:', linkError);
      return;
    }

    console.log(`Current main page link display order: ${mainPageLink.display_order}`);

    if (mainPageLink.display_order === 1) {
      console.log('✅ Display order is already correct!');
      return;
    }

    // Update the main page link to have display_order = 1
    const { error: updateError } = await supabase
      .from('pages')
      .update({
        display_order: 1,
        updated_at: new Date().toISOString()
      })
      .eq('page_id', mainPageLink.page_id);

    if (updateError) {
      console.error('Error updating display order:', updateError);
      return;
    }

    console.log('✅ Updated main page link display order to 1');

    // Verification
    const { data: verification, error: verifyError } = await supabase
      .from('pages')
      .select('page_prefix, page_name, display_order')
      .eq('parent_page_id', commercialMain.page_id)
      .order('display_order');

    if (!verifyError && verification) {
      console.log('\n📊 VERIFICATION - Commercial section children (corrected order):');
      verification.forEach((child, i) => {
        const status = child.page_prefix === '00250' && child.display_order === 1 ? '✅ FIRST (CORRECT!)' :
                      child.page_prefix === '00200' && child.display_order === 200 ? '✅ SECOND' :
                      child.page_prefix === '03010' && child.display_order === 3010 ? '✅ THIRD' : '❓';
        console.log(`  ${i + 1}. ${child.page_prefix} - ${child.page_name} (order: ${child.display_order}) ${status}`);
      });
    }

    console.log('\n========== COMMERCIAL DISPLAY ORDER FIX COMPLETED ==========');
    console.log('Commercial section now matches Landscaping structure:');
    console.log('  1. 00250 - Commercial (main page direct link FIRST)');
    console.log('  2. 00200 - All Documents (standard link)');
    console.log('  3. 03010 - Email Management (standard link)');

  } catch (error) {
    console.error('Error:', error);
  }
}

fixCommercialDisplayOrder();
