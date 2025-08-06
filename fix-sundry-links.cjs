const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

async function fixSundryLinks() {
  console.log('=== FIXING SUNDRY SECTION LINKS ===\n');
  
  // Get the Sundry sub-section
  const { data: sundrySection } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', '00877')
    .eq('hierarchy_level', 1)
    .eq('is_active', true);
    
  if (!sundrySection || sundrySection.length === 0) {
    console.log('❌ No Sundry sub-section found');
    return;
  }
  
  const sundryRecord = sundrySection[0];
  const sundryId = sundryRecord.page_id;
  console.log(`✅ Found Sundry sub-section: ${sundryRecord.page_prefix} - ${sundryRecord.page_name} (ID: ${sundryId})`);
  
  // Get all links under Sundry
  const { data: sundryLinks } = await supabase
    .from('pages')
    .select('*')
    .eq('parent_page_id', sundryId)
    .eq('is_active', true);
    
  if (sundryLinks && sundryLinks.length > 0) {
    console.log('\nCurrent links under Sundry:');
    sundryLinks.forEach(link => {
      console.log(`  - ${link.page_prefix} - ${link.page_name} (Standard: ${link.is_standard_link})`);
    });
    
    // Remove all links except the first self-link
    let selfLinkFound = false;
    for (const link of sundryLinks) {
      if (link.page_prefix === '00877' && !selfLinkFound) {
        // Keep the first self-link
        selfLinkFound = true;
        console.log(`  ✅ Keeping self-link: ${link.page_prefix} - ${link.page_name}`);
      } else {
        // Remove all other links
        await supabase
          .from('pages')
          .update({ is_active: false })
          .eq('page_id', link.page_id);
        console.log(`  ✅ Removed: ${link.page_prefix} - ${link.page_name}`);
      }
    }
  }
  
  // Final verification
  console.log('\n=== FINAL SUNDRY VERIFICATION ===\n');
  
  const { data: finalSundryLinks } = await supabase
    .from('pages')
    .select('*')
    .eq('parent_page_id', sundryId)
    .eq('is_active', true)
    .order('display_order');
    
  console.log('00877 - Sundry (sub-button)');
  if (finalSundryLinks && finalSundryLinks.length > 0) {
    finalSundryLinks.forEach(link => {
      console.log(`  └── ${link.page_prefix} - ${link.page_name} (link)`);
    });
  } else {
    console.log('  └── No links found');
  }
  
  console.log('\n✅ Sundry section fix completed!');
}

fixSundryLinks().catch(console.error);
