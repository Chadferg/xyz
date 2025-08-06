import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

async function addStandardLinksToSubButton(subButtonId, subButtonPrefix, subButtonName) {
  console.log(`\n   Adding standard links to ${subButtonPrefix} - ${subButtonName}:`);
  
  // Check if 00200 - All Documents already exists for this sub-button
  const { data: existingAllDocs } = await supabase
    .from('pages')
    .select('page_id')
    .eq('page_prefix', '00200')
    .eq('parent_page_id', subButtonId)
    .eq('is_active', true);
  
  if (!existingAllDocs || existingAllDocs.length === 0) {
    // Add 00200 - All Documents link
    const { error: error200 } = await supabase
      .from('pages')
      .insert({
        page_prefix: '00200',
        page_name: 'All Documents',
        page_slug: 'all-documents',
        parent_page_id: subButtonId,
        hierarchy_level: 2,
        display_order: 100,
        is_active: true,
        is_standard_link: true,
        organization_id: '90cd635a-380f-4586-a3b7-a09103b6df94',
        organisation_name: 'Organisations - EPCM',
        sector_id: 'd823e44c-844b-4a2e-9b10-9356d497dc2b'
      });
      
    if (error200) {
      console.error(`     ❌ Error adding 00200 link:`, error200);
    } else {
      console.log(`     ✅ Added 00200 - All Documents link`);
    }
  } else {
    console.log(`     ✅ 00200 - All Documents already exists`);
  }
  
  // Check if 03010 - Email Management already exists for this sub-button
  const { data: existingEmail } = await supabase
    .from('pages')
    .select('page_id')
    .eq('page_prefix', '03010')
    .eq('parent_page_id', subButtonId)
    .eq('is_active', true);
  
  if (!existingEmail || existingEmail.length === 0) {
    // Add 03010 - Email Management link
    const { error: error3010 } = await supabase
      .from('pages')
      .insert({
        page_prefix: '03010',
        page_name: 'Email Management',
        page_slug: 'email-management',
        parent_page_id: subButtonId,
        hierarchy_level: 2,
        display_order: 200,
        is_active: true,
        is_standard_link: true,
        organization_id: '90cd635a-380f-4586-a3b7-a09103b6df94',
        organisation_name: 'Organisations - EPCM',
        sector_id: 'd823e44c-844b-4a2e-9b10-9356d497dc2b'
      });
      
    if (error3010) {
      console.error(`     ❌ Error adding 03010 link:`, error3010);
    } else {
      console.log(`     ✅ Added 03010 - Email Management link`);
    }
  } else {
    console.log(`     ✅ 03010 - Email Management already exists`);
  }
  
  // Check if self-link exists for this sub-button
  const { data: existingSelf } = await supabase
    .from('pages')
    .select('page_id')
    .eq('page_prefix', subButtonPrefix)
    .eq('parent_page_id', subButtonId)
    .eq('is_standard_link', false)
    .eq('is_active', true);
  
  if (!existingSelf || existingSelf.length === 0) {
    // Add self-referential link
    const { error: errorSelf } = await supabase
      .from('pages')
      .insert({
        page_prefix: subButtonPrefix,
        page_name: subButtonName,
        page_slug: subButtonName.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, ''),
        parent_page_id: subButtonId,
        hierarchy_level: 2,
        display_order: 1,
        is_active: true,
        is_standard_link: false,
        organization_id: '90cd635a-380f-4586-a3b7-a09103b6df94',
        organisation_name: 'Organisations - EPCM',
        sector_id: 'd823e44c-844b-4a2e-9b10-9356d497dc2b'
      });
      
    if (errorSelf) {
      console.error(`     ❌ Error adding self-link:`, errorSelf);
    } else {
      console.log(`     ✅ Added ${subButtonPrefix} - ${subButtonName} self-link`);
    }
  } else {
    console.log(`     ✅ ${subButtonPrefix} - ${subButtonName} self-link already exists`);
  }
}

async function fixDesignSection() {
  console.log('\n=== FIXING DESIGN SECTION ===');
  
  // Get main Design section
  const { data: mainDesign } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', '00800')
    .eq('is_active', true)
    .is('parent_page_id', null)
    .limit(1);
    
  if (!mainDesign || mainDesign.length === 0) {
    console.log('❌ No main Design section found');
    return;
  }
  
  const mainDesignId = mainDesign[0].page_id;
  console.log(`✅ Main Design: ${mainDesign[0].page_prefix} - ${mainDesign[0].page_name}`);
  
  // Get Design sub-buttons (engineering disciplines)
  const { data: designSubButtons } = await supabase
    .from('pages')
    .select('*')
    .eq('parent_page_id', mainDesignId)
    .eq('is_active', true)
    .neq('is_standard_link', true) // Exclude standard links
    .order('page_prefix');
    
  if (!designSubButtons || designSubButtons.length === 0) {
    console.log('❌ No Design sub-buttons found');
    return;
  }
  
  console.log(`📊 Found ${designSubButtons.length} Design sub-buttons`);
  
  // Add standard links to each sub-button
  for (const subButton of designSubButtons) {
    console.log(`\n🔧 Processing: ${subButton.page_prefix} - ${subButton.page_name}`);
    await addStandardLinksToSubButton(subButton.page_id, subButton.page_prefix, subButton.page_name);
  }
}

async function fixDeveloperSection() {
  console.log('\n=== FIXING DEVELOPER SECTION ===');
  
  // Get main Developer section
  const { data: mainDeveloper } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', '00872')
    .eq('is_active', true)
    .is('parent_page_id', null)
    .limit(1);
    
  if (!mainDeveloper || mainDeveloper.length === 0) {
    console.log('❌ No main Developer section found');
    return;
  }
  
  const mainDeveloperId = mainDeveloper[0].page_id;
  console.log(`✅ Main Developer: ${mainDeveloper[0].page_prefix} - ${mainDeveloper[0].page_name}`);
  
  // Get Developer sub-buttons
  const { data: developerSubButtons } = await supabase
    .from('pages')
    .select('*')
    .eq('parent_page_id', mainDeveloperId)
    .eq('is_active', true)
    .neq('is_standard_link', true) // Exclude standard links
    .order('page_prefix');
    
  if (!developerSubButtons || developerSubButtons.length === 0) {
    console.log('❌ No Developer sub-buttons found');
    return;
  }
  
  console.log(`📊 Found ${developerSubButtons.length} Developer sub-buttons`);
  
  // Add standard links to each sub-button
  for (const subButton of developerSubButtons) {
    console.log(`\n🔧 Processing: ${subButton.page_prefix} - ${subButton.page_name}`);
    await addStandardLinksToSubButton(subButton.page_id, subButton.page_prefix, subButton.page_name);
  }
}

async function fixITSection() {
  console.log('\n=== FIXING IT SECTION ===');
  
  // Get main IT section
  const { data: mainIT } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', '02050')
    .eq('is_active', true)
    .is('parent_page_id', null)
    .limit(1);
    
  if (!mainIT || mainIT.length === 0) {
    console.log('❌ No main IT section found');
    return;
  }
  
  const mainITId = mainIT[0].page_id;
  console.log(`✅ Main IT: ${mainIT[0].page_prefix} - ${mainIT[0].page_name}`);
  
  // Get IT sub-buttons (excluding the duplicate main IT sub-button)
  const { data: itSubButtons } = await supabase
    .from('pages')
    .select('*')
    .eq('parent_page_id', mainITId)
    .eq('is_active', true)
    .neq('is_standard_link', true) // Exclude standard links
    .neq('page_prefix', '02050') // Exclude duplicate main IT sub-button
    .order('page_prefix');
    
  if (!itSubButtons || itSubButtons.length === 0) {
    console.log('❌ No IT sub-buttons found');
    return;
  }
  
  console.log(`📊 Found ${itSubButtons.length} IT sub-buttons`);
  
  // Add standard links to each sub-button
  for (const subButton of itSubButtons) {
    console.log(`\n🔧 Processing: ${subButton.page_prefix} - ${subButton.page_name}`);
    await addStandardLinksToSubButton(subButton.page_id, subButton.page_prefix, subButton.page_name);
  }
}

async function fixProjectControlsSection() {
  console.log('\n=== FIXING PROJECT CONTROLS SECTION ===');
  
  // Get main Project Controls section
  const { data: mainPC } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', '02000')
    .eq('is_active', true)
    .is('parent_page_id', null)
    .limit(1);
    
  if (!mainPC || mainPC.length === 0) {
    console.log('❌ No main Project Controls section found');
    return;
  }
  
  const mainPCId = mainPC[0].page_id;
  console.log(`✅ Main Project Controls: ${mainPC[0].page_prefix} - ${mainPC[0].page_name}`);
  
  // Get Project Controls sub-buttons (excluding the duplicate main PC sub-button)
  const { data: pcSubButtons } = await supabase
    .from('pages')
    .select('*')
    .eq('parent_page_id', mainPCId)
    .eq('is_active', true)
    .neq('is_standard_link', true) // Exclude standard links
    .neq('page_prefix', '02000') // Exclude duplicate main PC sub-button
    .order('page_prefix');
    
  if (!pcSubButtons || pcSubButtons.length === 0) {
    console.log('❌ No Project Controls sub-buttons found');
    return;
  }
  
  console.log(`📊 Found ${pcSubButtons.length} Project Controls sub-buttons`);
  
  // Add standard links to each sub-button
  for (const subButton of pcSubButtons) {
    console.log(`\n🔧 Processing: ${subButton.page_prefix} - ${subButton.page_name}`);
    await addStandardLinksToSubButton(subButton.page_id, subButton.page_prefix, subButton.page_name);
  }
}

async function fixAllSections() {
  console.log('🔧 FIXING ALL ACCORDION SECTION HIERARCHIES');
  console.log('===========================================');
  
  try {
    await fixDesignSection();
    await fixDeveloperSection();
    await fixITSection();
    await fixProjectControlsSection();
    
    console.log('\n✅ ALL SECTION HIERARCHY FIXES COMPLETED');
    console.log('\n📋 Next steps:');
    console.log('   1. Run verify-section-hierarchies.js to confirm fixes');
    console.log('   2. Test the accordion UI to ensure proper rendering');
    console.log('   3. Clear any frontend caches if needed');
    
  } catch (error) {
    console.error('❌ Error during fixes:', error);
  }
}

fixAllSections();
