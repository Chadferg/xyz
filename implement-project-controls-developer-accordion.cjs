const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

async function implementAccordionHierarchy() {
  console.log('=== IMPLEMENTING PROJECT CONTROLS AND DEVELOPER ACCORDION HIERARCHY ===\n');
  
  // Step 1: Get the main sections (with parent_page_id = null)
  const { data: projectControlsMain } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', '02000')
    .eq('hierarchy_level', 0)
    .eq('is_active', true)
    .is('parent_page_id', null);
    
  const { data: developerMain } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', '00872')
    .eq('hierarchy_level', 0)
    .eq('is_active', true)
    .is('parent_page_id', null);
    
  if (!projectControlsMain || projectControlsMain.length === 0) {
    console.log('❌ No Project Controls main section found');
    return;
  }
  
  if (!developerMain || developerMain.length === 0) {
    console.log('❌ No Developer main section found');
    return;
  }
  
  const pcMainId = projectControlsMain[0].id;
  const devMainId = developerMain[0].id;
  
  console.log(`✅ Project Controls Main: ${projectControlsMain[0].page_prefix} - ${projectControlsMain[0].page_name} (ID: ${pcMainId})`);
  console.log(`✅ Developer Main: ${developerMain[0].page_prefix} - ${developerMain[0].page_name} (ID: ${devMainId})`);
  
  // Step 2: Get the potential sub-sections
  const { data: quantitySurveying } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', '02025')
    .eq('is_active', true);
    
  const { data: scheduling } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', '02035')
    .eq('is_active', true);
    
  const { data: developerSub } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', '00873')
    .eq('is_active', true);
    
  const { data: developerSettings } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', '20501')
    .eq('is_active', true);
  
  console.log('\n=== SETTING UP PROJECT CONTROLS HIERARCHY ===\n');
  
  // Step 3: Set up Project Controls sub-sections
  if (quantitySurveying && quantitySurveying.length > 0) {
    const qsRecord = quantitySurveying[0];
    console.log(`Found: ${qsRecord.page_prefix} - ${qsRecord.page_name}`);
    
    // Update to be a sub-section of Project Controls
    const { error } = await supabase
      .from('pages')
      .update({
        parent_page_id: pcMainId,
        hierarchy_level: 1,
        display_order: 1
      })
      .eq('id', qsRecord.id);
      
    if (error) {
      console.error('Error updating Quantity Surveying:', error);
    } else {
      console.log('✅ Updated 02025 - Quantity Surveying as sub-section of Project Controls');
    }
  }
  
  if (scheduling && scheduling.length > 0) {
    const schedRecord = scheduling[0];
    console.log(`Found: ${schedRecord.page_prefix} - ${schedRecord.page_name}`);
    
    // Update to be a sub-section of Project Controls
    const { error } = await supabase
      .from('pages')
      .update({
        parent_page_id: pcMainId,
        hierarchy_level: 1,
        display_order: 2
      })
      .eq('id', schedRecord.id);
      
    if (error) {
      console.error('Error updating Scheduling:', error);
    } else {
      console.log('✅ Updated 02035 - Scheduling as sub-section of Project Controls');
    }
  }
  
  console.log('\n=== SETTING UP DEVELOPER HIERARCHY ===\n');
  
  // Step 4: Set up Developer sub-sections
  if (developerSub && developerSub.length > 0) {
    const devSubRecord = developerSub[0];
    console.log(`Found: ${devSubRecord.page_prefix} - ${devSubRecord.page_name}`);
    
    // Update to be a sub-section of Developer
    const { error } = await supabase
      .from('pages')
      .update({
        parent_page_id: devMainId,
        hierarchy_level: 1,
        display_order: 1
      })
      .eq('id', devSubRecord.id);
      
    if (error) {
      console.error('Error updating Developer sub-section:', error);
    } else {
      console.log('✅ Updated 00873 - Developer as sub-section of main Developer');
    }
  }
  
  if (developerSettings && developerSettings.length > 0) {
    const devSettingsRecord = developerSettings[0];
    console.log(`Found: ${devSettingsRecord.page_prefix} - ${devSettingsRecord.page_name}`);
    
    // Update to be a sub-section of Developer
    const { error } = await supabase
      .from('pages')
      .update({
        parent_page_id: devMainId,
        hierarchy_level: 1,
        display_order: 2
      })
      .eq('id', devSettingsRecord.id);
      
    if (error) {
      console.error('Error updating Developer Settings:', error);
    } else {
      console.log('✅ Updated 20501 - Developer Settings as sub-section of main Developer');
    }
  }
  
  console.log('\n=== ADDING STANDARD LINKS TO SUB-SECTIONS ===\n');
  
  // Step 5: Add standard links (00200 and 03010) to each sub-section
  const subSections = [
    { prefix: '02025', name: 'Quantity Surveying', parentId: pcMainId },
    { prefix: '02035', name: 'Scheduling', parentId: pcMainId },
    { prefix: '00873', name: 'Developer', parentId: devMainId },
    { prefix: '20501', name: 'Developer Settings', parentId: devMainId }
  ];
  
  for (const subSection of subSections) {
    // Get the sub-section record
    const { data: subSectionRecord } = await supabase
      .from('pages')
      .select('*')
      .eq('page_prefix', subSection.prefix)
      .eq('parent_page_id', subSection.parentId)
      .eq('is_active', true)
      .single();
      
    if (subSectionRecord) {
      console.log(`\nAdding standard links to ${subSection.prefix} - ${subSection.name}:`);
      
      // Add 00200 - All Documents link
      const { error: error200 } = await supabase
        .from('pages')
        .insert({
          page_prefix: '00200',
          page_name: 'All Documents',
          parent_page_id: subSectionRecord.id,
          hierarchy_level: 2,
          display_order: 1,
          is_active: true,
          is_standard_link: true
        });
        
      if (error200) {
        console.error(`Error adding 00200 link to ${subSection.prefix}:`, error200);
      } else {
        console.log(`  ✅ Added 00200 - All Documents link`);
      }
      
      // Add 03010 - Email Management link
      const { error: error3010 } = await supabase
        .from('pages')
        .insert({
          page_prefix: '03010',
          page_name: 'Email Management',
          parent_page_id: subSectionRecord.id,
          hierarchy_level: 2,
          display_order: 2,
          is_active: true,
          is_standard_link: true
        });
        
      if (error3010) {
        console.error(`Error adding 03010 link to ${subSection.prefix}:`, error3010);
      } else {
        console.log(`  ✅ Added 03010 - Email Management link`);
      }
      
      // Add self-referential link
      const { error: errorSelf } = await supabase
        .from('pages')
        .insert({
          page_prefix: subSection.prefix,
          page_name: subSection.name,
          parent_page_id: subSectionRecord.id,
          hierarchy_level: 2,
          display_order: 0,
          is_active: true,
          is_standard_link: false
        });
        
      if (errorSelf) {
        console.error(`Error adding self-link to ${subSection.prefix}:`, errorSelf);
      } else {
        console.log(`  ✅ Added ${subSection.prefix} - ${subSection.name} self-link`);
      }
    }
  }
  
  console.log('\n=== FINAL STRUCTURE VERIFICATION ===\n');
  
  // Verify Project Controls structure
  const { data: pcStructure } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', '02000')
    .eq('parent_page_id', null)
    .eq('is_active', true)
    .single();
    
  if (pcStructure) {
    console.log('02000 - Project Controls (main button)');
    
    const { data: pcSubs } = await supabase
      .from('pages')
      .select('*')
      .eq('parent_page_id', pcStructure.id)
      .eq('is_active', true)
      .order('display_order');
      
    for (const sub of pcSubs || []) {
      console.log(`  ├── ${sub.page_prefix} - ${sub.page_name} (sub-button)`);
      
      const { data: subLinks } = await supabase
        .from('pages')
        .select('*')
        .eq('parent_page_id', sub.id)
        .eq('is_active', true)
        .order('display_order');
        
      for (const link of subLinks || []) {
        console.log(`  │   ├── ${link.page_prefix} - ${link.page_name} (link)`);
      }
    }
  }
  
  // Verify Developer structure
  const { data: devStructure } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', '00872')
    .eq('parent_page_id', null)
    .eq('is_active', true)
    .single();
    
  if (devStructure) {
    console.log('\n00872 - Developer (main button)');
    
    const { data: devSubs } = await supabase
      .from('pages')
      .select('*')
      .eq('parent_page_id', devStructure.id)
      .eq('is_active', true)
      .order('display_order');
      
    for (const sub of devSubs || []) {
      console.log(`  ├── ${sub.page_prefix} - ${sub.page_name} (sub-button)`);
      
      const { data: subLinks } = await supabase
        .from('pages')
        .select('*')
        .eq('parent_page_id', sub.id)
        .eq('is_active', true)
        .order('display_order');
        
      for (const link of subLinks || []) {
        console.log(`  │   ├── ${link.page_prefix} - ${link.page_name} (link)`);
      }
    }
  }
  
  console.log('\n✅ Project Controls and Developer accordion hierarchy implementation completed!');
}

implementAccordionHierarchy().catch(console.error);
