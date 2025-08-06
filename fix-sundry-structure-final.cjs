const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

async function fixSundryStructureFinal() {
  console.log('=== FIXING SUNDRY STRUCTURE - MOVING LINKS TO SUNDRY ===\n');
  
  // Step 1: Get the main Developer section
  const { data: developerMain } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', '00872')
    .eq('hierarchy_level', 0)
    .eq('is_active', true)
    .is('parent_page_id', null);
    
  if (!developerMain || developerMain.length === 0) {
    console.log('❌ No Developer main section found');
    return;
  }
  
  const devMainRecord = developerMain[0];
  const devMainId = devMainRecord.page_id;
  console.log(`✅ Developer Main: ${devMainRecord.page_prefix} - ${devMainRecord.page_name} (ID: ${devMainId})`);
  
  // Step 2: Get the Sundry sub-section
  const { data: sundrySection } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', '00877')
    .eq('parent_page_id', devMainId)
    .eq('hierarchy_level', 1)
    .eq('is_active', true);
    
  if (!sundrySection || sundrySection.length === 0) {
    console.log('❌ No Sundry sub-section found');
    return;
  }
  
  const sundryRecord = sundrySection[0];
  const sundryId = sundryRecord.page_id;
  console.log(`✅ Found Sundry sub-section: ${sundryRecord.page_prefix} - ${sundryRecord.page_name} (ID: ${sundryId})`);
  
  // Step 3: Remove 00200 and 03010 as direct sub-sections of Developer main
  console.log('\n=== REMOVING 00200 AND 03010 AS DIRECT SUB-SECTIONS ===\n');
  
  const { data: directSubSections } = await supabase
    .from('pages')
    .select('*')
    .eq('parent_page_id', devMainId)
    .in('page_prefix', ['00200', '03010'])
    .eq('is_active', true);
    
  if (directSubSections && directSubSections.length > 0) {
    for (const section of directSubSections) {
      // Reset to not be a sub-section of Developer
      await supabase
        .from('pages')
        .update({
          parent_page_id: null,
          hierarchy_level: 0,
          display_order: null
        })
        .eq('page_id', section.page_id);
      console.log(`✅ Removed ${section.page_prefix} - ${section.page_name} as direct sub-section`);
    }
  }
  
  // Step 4: Add 00200 and 03010 as links under Sundry
  console.log('\n=== ADDING 00200 AND 03010 AS LINKS UNDER SUNDRY ===\n');
  
  // Add 00200 - All Documents link under Sundry
  await supabase
    .from('pages')
    .insert({
      page_prefix: '00200',
      page_name: 'All Documents',
      page_slug: 'all-documents',
      parent_page_id: sundryId,
      hierarchy_level: 2,
      display_order: 1,
      is_active: true,
      is_standard_link: true,
      is_virtual: false,
      sector_id: devMainRecord.sector_id,
      organization_id: devMainRecord.organization_id,
      organisation_id: devMainRecord.organisation_id,
      organisation_name: devMainRecord.organisation_name,
      sector_name: devMainRecord.sector_name,
      sector_uuid: devMainRecord.sector_uuid
    });
  console.log('✅ Added 00200 - All Documents link under Sundry');
  
  // Add 03010 - Email Management link under Sundry
  await supabase
    .from('pages')
    .insert({
      page_prefix: '03010',
      page_name: 'Email Management',
      page_slug: 'email-management',
      parent_page_id: sundryId,
      hierarchy_level: 2,
      display_order: 2,
      is_active: true,
      is_standard_link: true,
      is_virtual: false,
      sector_id: devMainRecord.sector_id,
      organization_id: devMainRecord.organization_id,
      organisation_id: devMainRecord.organisation_id,
      organisation_name: devMainRecord.organisation_name,
      sector_name: devMainRecord.sector_name,
      sector_uuid: devMainRecord.sector_uuid
    });
  console.log('✅ Added 03010 - Email Management link under Sundry');
  
  // Step 5: Final verification
  console.log('\n=== FINAL DEVELOPER STRUCTURE VERIFICATION ===\n');
  
  const { data: devStructure } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', '00872')
    .is('parent_page_id', null)
    .eq('is_active', true)
    .single();
    
  if (devStructure) {
    console.log('00872 - Developer (main button)');
    
    const { data: devSubs } = await supabase
      .from('pages')
      .select('*')
      .eq('parent_page_id', devStructure.page_id)
      .eq('is_active', true)
      .order('display_order');
      
    for (const sub of devSubs || []) {
      console.log(`  ├── ${sub.page_prefix} - ${sub.page_name} (sub-button)`);
      
      const { data: subLinks } = await supabase
        .from('pages')
        .select('*')
        .eq('parent_page_id', sub.page_id)
        .eq('is_active', true)
        .order('display_order');
        
      for (const link of subLinks || []) {
        console.log(`  │   ├── ${link.page_prefix} - ${link.page_name} (link)`);
      }
    }
  }
  
  console.log('\n✅ Final Sundry structure fix completed!');
}

fixSundryStructureFinal().catch(console.error);
