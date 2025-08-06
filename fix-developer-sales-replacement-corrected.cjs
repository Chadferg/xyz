const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

async function fixDeveloperSalesReplacement() {
  console.log('=== FIXING DEVELOPER SECTION: REPLACING DEVELOPER SETTINGS WITH SALES ===\n');
  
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
  
  // Step 2: Remove Developer Settings (20501) from being a sub-section if it exists
  console.log('\n=== CHECKING FOR DEVELOPER SETTINGS AS SUB-SECTION ===\n');
  
  const { data: devSettings } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', '20501')
    .eq('parent_page_id', devMainId)
    .eq('is_active', true);
    
  if (devSettings && devSettings.length > 0) {
    const devSettingsRecord = devSettings[0];
    const devSettingsId = devSettingsRecord.page_id;
    console.log(`Found Developer Settings: ${devSettingsRecord.page_prefix} - ${devSettingsRecord.page_name}`);
    
    // Remove all links under Developer Settings first
    const { data: devSettingsLinks } = await supabase
      .from('pages')
      .select('*')
      .eq('parent_page_id', devSettingsId)
      .eq('is_active', true);
      
    if (devSettingsLinks && devSettingsLinks.length > 0) {
      console.log('Removing links under Developer Settings:');
      for (const link of devSettingsLinks) {
        const { error } = await supabase
          .from('pages')
          .update({ is_active: false })
          .eq('page_id', link.page_id);
          
        if (error) {
          console.error(`Error deactivating link ${link.page_prefix}:`, error);
        } else {
          console.log(`  ✅ Deactivated ${link.page_prefix} - ${link.page_name}`);
        }
      }
    }
    
    // Reset Developer Settings to not be a sub-section
    const { error } = await supabase
      .from('pages')
      .update({
        parent_page_id: null,
        hierarchy_level: 0,
        display_order: null
      })
      .eq('page_id', devSettingsId);
      
    if (error) {
      console.error('Error resetting Developer Settings:', error);
    } else {
      console.log('✅ Reset Developer Settings to top-level section');
    }
  } else {
    console.log('No Developer Settings found as sub-section');
  }
  
  // Step 3: Set up Sales (00875) as a sub-section of Developer
  console.log('\n=== SETTING UP SALES AS SUB-SECTION OF DEVELOPER ===\n');
  
  const { data: salesPages } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', '00875')
    .eq('is_active', true);
    
  if (salesPages && salesPages.length > 0) {
    const salesRecord = salesPages[0];
    const salesId = salesRecord.page_id;
    console.log(`Found Sales: ${salesRecord.page_prefix} - ${salesRecord.page_name}`);
    
    // Update Sales to be a sub-section of Developer
    const { error } = await supabase
      .from('pages')
      .update({
        parent_page_id: devMainId,
        hierarchy_level: 1,
        display_order: 2
      })
      .eq('page_id', salesId);
      
    if (error) {
      console.error('Error updating Sales:', error);
    } else {
      console.log('✅ Updated 00875 - Sales as sub-section of Developer');
    }
    
    // Step 4: Add standard links to Sales sub-section
    console.log('\n=== ADDING STANDARD LINKS TO SALES SUB-SECTION ===\n');
    
    // Add self-referential link
    const { error: errorSelf } = await supabase
      .from('pages')
      .insert({
        page_prefix: '00875',
        page_name: 'Sales',
        page_slug: 'sales',
        parent_page_id: salesId,
        hierarchy_level: 2,
        display_order: 0,
        is_active: true,
        is_standard_link: false,
        is_virtual: false,
        sector_id: salesRecord.sector_id,
        organization_id: salesRecord.organization_id,
        organisation_id: salesRecord.organisation_id,
        organisation_name: salesRecord.organisation_name,
        sector_name: salesRecord.sector_name,
        sector_uuid: salesRecord.sector_uuid
      });
      
    if (errorSelf) {
      console.error('Error adding Sales self-link:', errorSelf);
    } else {
      console.log('  ✅ Added 00875 - Sales self-link');
    }
    
    // Add 00200 - All Documents link
    const { error: error200 } = await supabase
      .from('pages')
      .insert({
        page_prefix: '00200',
        page_name: 'All Documents',
        page_slug: 'all-documents',
        parent_page_id: salesId,
        hierarchy_level: 2,
        display_order: 1,
        is_active: true,
        is_standard_link: true,
        is_virtual: false,
        sector_id: salesRecord.sector_id,
        organization_id: salesRecord.organization_id,
        organisation_id: salesRecord.organisation_id,
        organisation_name: salesRecord.organisation_name,
        sector_name: salesRecord.sector_name,
        sector_uuid: salesRecord.sector_uuid
      });
      
    if (error200) {
      console.error('Error adding 00200 link to Sales:', error200);
    } else {
      console.log('  ✅ Added 00200 - All Documents link');
    }
    
    // Add 03010 - Email Management link
    const { error: error3010 } = await supabase
      .from('pages')
      .insert({
        page_prefix: '03010',
        page_name: 'Email Management',
        page_slug: 'email-management',
        parent_page_id: salesId,
        hierarchy_level: 2,
        display_order: 2,
        is_active: true,
        is_standard_link: true,
        is_virtual: false,
        sector_id: salesRecord.sector_id,
        organization_id: salesRecord.organization_id,
        organisation_id: salesRecord.organisation_id,
        organisation_name: salesRecord.organisation_name,
        sector_name: salesRecord.sector_name,
        sector_uuid: salesRecord.sector_uuid
      });
      
    if (error3010) {
      console.error('Error adding 03010 link to Sales:', error3010);
    } else {
      console.log('  ✅ Added 03010 - Email Management link');
    }
  } else {
    console.log('❌ No Sales page found');
  }
  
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
  
  console.log('\n✅ Developer section fix completed! Sales is now a sub-section instead of Developer Settings.');
}

fixDeveloperSalesReplacement().catch(console.error);
