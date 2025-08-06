const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

async function implementCorrectDeveloperStructure() {
  console.log('=== IMPLEMENTING CORRECT DEVELOPER STRUCTURE ===\n');
  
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
  
  // Step 2: Clean up existing structure - remove all current sub-sections
  console.log('\n=== CLEANING UP EXISTING STRUCTURE ===\n');
  
  const { data: existingSubs } = await supabase
    .from('pages')
    .select('*')
    .eq('parent_page_id', devMainId)
    .eq('is_active', true);
    
  if (existingSubs && existingSubs.length > 0) {
    console.log('Removing existing sub-sections and their links:');
    for (const sub of existingSubs) {
      // First remove all links under this sub-section
      const { data: subLinks } = await supabase
        .from('pages')
        .select('*')
        .eq('parent_page_id', sub.page_id)
        .eq('is_active', true);
        
      if (subLinks && subLinks.length > 0) {
        for (const link of subLinks) {
          await supabase
            .from('pages')
            .update({ is_active: false })
            .eq('page_id', link.page_id);
          console.log(`  ✅ Deactivated link: ${link.page_prefix} - ${link.page_name}`);
        }
      }
      
      // Reset the sub-section to not be a child of Developer
      await supabase
        .from('pages')
        .update({
          parent_page_id: null,
          hierarchy_level: 0,
          display_order: null
        })
        .eq('page_id', sub.page_id);
      console.log(`  ✅ Reset sub-section: ${sub.page_prefix} - ${sub.page_name}`);
    }
  }
  
  // Step 3: Create the correct structure
  console.log('\n=== CREATING CORRECT DEVELOPER STRUCTURE ===\n');
  
  // Get the sections we need
  const { data: developerSub } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', '00872')
    .eq('is_active', true)
    .neq('page_id', devMainId);
    
  const { data: salesSub } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', '00875')
    .eq('is_active', true);
    
  const { data: sundrySub } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', '00877')
    .eq('is_active', true);
    
  const { data: allDocsSub } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', '00200')
    .eq('is_active', true);
    
  const { data: emailSub } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', '03010')
    .eq('is_active', true);
  
  // Sub-section 1: 00872 - Developer (sub-button)
  if (developerSub && developerSub.length > 0) {
    const devSubRecord = developerSub[0];
    await supabase
      .from('pages')
      .update({
        parent_page_id: devMainId,
        hierarchy_level: 1,
        display_order: 1
      })
      .eq('page_id', devSubRecord.page_id);
    console.log('✅ Set up 00872 - Developer as sub-section');
    
    // Add links to Developer sub-section
    await addStandardLinks(devSubRecord, '00872', 'Developer', devMainRecord);
  }
  
  // Sub-section 2: 00875 - Sales (sub-button)
  if (salesSub && salesSub.length > 0) {
    const salesRecord = salesSub[0];
    await supabase
      .from('pages')
      .update({
        parent_page_id: devMainId,
        hierarchy_level: 1,
        display_order: 2
      })
      .eq('page_id', salesRecord.page_id);
    console.log('✅ Set up 00875 - Sales as sub-section');
    
    // Add links to Sales sub-section
    await addStandardLinks(salesRecord, '00875', 'Sales', devMainRecord);
  }
  
  // Sub-section 3: 00877 - Sundry (sub-button)
  if (sundrySub && sundrySub.length > 0) {
    const sundryRecord = sundrySub[0];
    await supabase
      .from('pages')
      .update({
        parent_page_id: devMainId,
        hierarchy_level: 1,
        display_order: 3
      })
      .eq('page_id', sundryRecord.page_id);
    console.log('✅ Set up 00877 - Sundry as sub-section');
    
    // Add only self-link to Sundry sub-section
    await supabase
      .from('pages')
      .insert({
        page_prefix: '00877',
        page_name: 'Sundry',
        page_slug: 'sundry',
        parent_page_id: sundryRecord.page_id,
        hierarchy_level: 2,
        display_order: 0,
        is_active: true,
        is_standard_link: false,
        is_virtual: false,
        sector_id: devMainRecord.sector_id,
        organization_id: devMainRecord.organization_id,
        organisation_id: devMainRecord.organisation_id,
        organisation_name: devMainRecord.organisation_name,
        sector_name: devMainRecord.sector_name,
        sector_uuid: devMainRecord.sector_uuid
      });
    console.log('  ✅ Added 00877 - Sundry self-link');
  }
  
  // Sub-section 4: 00200 - All Documents (sub-button)
  if (allDocsSub && allDocsSub.length > 0) {
    const allDocsRecord = allDocsSub[0];
    await supabase
      .from('pages')
      .update({
        parent_page_id: devMainId,
        hierarchy_level: 1,
        display_order: 4
      })
      .eq('page_id', allDocsRecord.page_id);
    console.log('✅ Set up 00200 - All Documents as sub-section');
  }
  
  // Sub-section 5: 03010 - Email Management (sub-button)
  if (emailSub && emailSub.length > 0) {
    const emailRecord = emailSub[0];
    await supabase
      .from('pages')
      .update({
        parent_page_id: devMainId,
        hierarchy_level: 1,
        display_order: 5
      })
      .eq('page_id', emailRecord.page_id);
    console.log('✅ Set up 03010 - Email Management as sub-section');
  }
  
  // Step 4: Final verification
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
  
  console.log('\n✅ Correct Developer structure implementation completed!');
}

async function addStandardLinks(parentRecord, prefix, name, mainRecord) {
  const parentId = parentRecord.page_id;
  
  // Add self-referential link
  await supabase
    .from('pages')
    .insert({
      page_prefix: prefix,
      page_name: name,
      page_slug: name.toLowerCase().replace(/\s+/g, '-'),
      parent_page_id: parentId,
      hierarchy_level: 2,
      display_order: 0,
      is_active: true,
      is_standard_link: false,
      is_virtual: false,
      sector_id: mainRecord.sector_id,
      organization_id: mainRecord.organization_id,
      organisation_id: mainRecord.organisation_id,
      organisation_name: mainRecord.organisation_name,
      sector_name: mainRecord.sector_name,
      sector_uuid: mainRecord.sector_uuid
    });
  console.log(`  ✅ Added ${prefix} - ${name} self-link`);
  
  // Add 00200 - All Documents link
  await supabase
    .from('pages')
    .insert({
      page_prefix: '00200',
      page_name: 'All Documents',
      page_slug: 'all-documents',
      parent_page_id: parentId,
      hierarchy_level: 2,
      display_order: 1,
      is_active: true,
      is_standard_link: true,
      is_virtual: false,
      sector_id: mainRecord.sector_id,
      organization_id: mainRecord.organization_id,
      organisation_id: mainRecord.organisation_id,
      organisation_name: mainRecord.organisation_name,
      sector_name: mainRecord.sector_name,
      sector_uuid: mainRecord.sector_uuid
    });
  console.log(`  ✅ Added 00200 - All Documents link`);
  
  // Add 03010 - Email Management link
  await supabase
    .from('pages')
    .insert({
      page_prefix: '03010',
      page_name: 'Email Management',
      page_slug: 'email-management',
      parent_page_id: parentId,
      hierarchy_level: 2,
      display_order: 2,
      is_active: true,
      is_standard_link: true,
      is_virtual: false,
      sector_id: mainRecord.sector_id,
      organization_id: mainRecord.organization_id,
      organisation_id: mainRecord.organisation_id,
      organisation_name: mainRecord.organisation_name,
      sector_name: mainRecord.sector_name,
      sector_uuid: mainRecord.sector_uuid
    });
  console.log(`  ✅ Added 03010 - Email Management link`);
}

implementCorrectDeveloperStructure().catch(console.error);
