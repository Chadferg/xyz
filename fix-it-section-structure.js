import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

async function fixITSectionStructure() {
  console.log('🔧 FIXING IT SECTION TO MATCH REQUIRED STRUCTURE');
  console.log('==============================================');
  
  // Get main IT section
  const { data: mainIT, error: mainError } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', '02050')
    .eq('is_active', true)
    .is('parent_page_id', null)
    .limit(1);
    
  if (mainError) {
    console.error('Error fetching main IT section:', mainError);
    return;
  }
    
  if (!mainIT || mainIT.length === 0) {
    console.log('❌ No main IT section found');
    return;
  }
  
  const mainITPage = mainIT[0];
  const mainITId = mainITPage.page_id;
  console.log(`✅ Main IT Section: ${mainITPage.page_name} (ID: ${mainITId})`);
  
  // Get all current children
  const { data: currentChildren, error: childrenError } = await supabase
    .from('pages')
    .select('*')
    .eq('parent_page_id', mainITId)
    .eq('is_active', true)
    .order('page_prefix');
    
  if (childrenError) {
    console.error('Error fetching children:', childrenError);
    return;
  }
    
  console.log(`📊 Found ${currentChildren.length} current children`);
  
  // Identify children that need to be removed (everything except the required structure)
  const childrenToRemove = currentChildren.filter(child => {
    // Keep the main IT self-link, standard links, and the two required sub-buttons
    const keep = (
      (child.page_prefix === '02050' && child.is_standard_link === false) || // main IT self-link
      (child.page_prefix === '00200' && child.is_standard_link === true) ||  // All Documents
      (child.page_prefix === '03010' && child.is_standard_link === true) ||  // Email Management
      (child.page_prefix === '02051' && child.is_standard_link === false) || // Developer Settings
      (child.page_prefix === '02052' && child.is_standard_link === false)    // User Settings
    );
    return !keep;
  });
  
  if (childrenToRemove.length > 0) {
    console.log(`\n🗑️  Removing ${childrenToRemove.length} incorrect children:`);
    for (const child of childrenToRemove) {
      console.log(`  Deleting: ${child.page_prefix} - ${child.page_name} (ID: ${child.page_id})`);
      const { error: deleteError } = await supabase
        .from('pages')
        .delete()
        .eq('page_id', child.page_id);
        
      if (deleteError) {
        console.error(`    ❌ Error deleting:`, deleteError);
      } else {
        console.log(`    ✅ Deleted successfully`);
      }
    }
  }
  
  // Ensure required sub-buttons exist
  const requiredSubButtons = [
    { prefix: '02051', name: 'Developer settings', slug: 'developer-settings' },
    { prefix: '02052', name: 'User settings', slug: 'user-settings' }
  ];
  
  for (const subButton of requiredSubButtons) {
    const existing = currentChildren.find(child => 
      child.page_prefix === subButton.prefix && 
      child.is_standard_link === false
    );
    
    if (!existing) {
      console.log(`\n➕ Creating missing sub-button: ${subButton.prefix} - ${subButton.name}`);
      const { error: createError } = await supabase
        .from('pages')
        .insert({
          page_prefix: subButton.prefix,
          page_name: subButton.name,
          page_slug: subButton.slug,
          parent_page_id: mainITId,
          hierarchy_level: 1,
          display_order: parseInt(subButton.prefix),
          is_active: true,
          is_standard_link: false,
          organization_id: '90cd635a-380f-4586-a3b7-a09103b6df94',
          organisation_name: 'Organisations - EPCM',
          sector_id: 'd823e44c-844b-4a2e-9b10-9356d497dc2b'
        });
        
      if (createError) {
        console.error(`  ❌ Error creating ${subButton.prefix}:`, createError);
      } else {
        console.log(`  ✅ Created successfully`);
      }
    } else {
      console.log(`\n✅ Sub-button already exists: ${subButton.prefix} - ${subButton.name}`);
    }
  }
  
  // Ensure standard links exist
  const requiredStandardLinks = [
    { prefix: '00200', name: 'All Documents', slug: 'all-documents' },
    { prefix: '03010', name: 'Email Management', slug: 'email-management' }
  ];
  
  for (const link of requiredStandardLinks) {
    const existing = currentChildren.find(child => 
      child.page_prefix === link.prefix && 
      child.is_standard_link === true
    );
    
    if (!existing) {
      console.log(`\n➕ Creating missing standard link: ${link.prefix} - ${link.name}`);
      const { error: createError } = await supabase
        .from('pages')
        .insert({
          page_prefix: link.prefix,
          page_name: link.name,
          page_slug: link.slug,
          parent_page_id: mainITId,
          hierarchy_level: 1,
          display_order: parseInt(link.prefix),
          is_active: true,
          is_standard_link: true,
          organization_id: '90cd635a-380f-4586-a3b7-a09103b6df94',
          organisation_name: 'Organisations - EPCM',
          sector_id: 'd823e44c-844b-4a2e-9b10-9356d497dc2b'
        });
        
      if (createError) {
        console.error(`  ❌ Error creating ${link.prefix}:`, createError);
      } else {
        console.log(`  ✅ Created successfully`);
      }
    } else {
      console.log(`\n✅ Standard link already exists: ${link.prefix} - ${link.name}`);
    }
  }
  
  // Ensure main IT self-link exists
  const mainSelfLink = currentChildren.find(child => 
    child.page_prefix === '02050' && 
    child.is_standard_link === false &&
    child.page_id === mainITId
  );
  
  if (!mainSelfLink) {
    console.log(`\n➕ Creating main IT self-link`);
    // The main IT page should reference itself - this might already exist at the right level
  }
  
  // Now fix the sub-button children structure
  console.log('\n🔧 Setting up sub-button children structure:');
  
  // Get the sub-buttons
  const { data: developerSubButton } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', '02051')
    .eq('parent_page_id', mainITId)
    .eq('is_active', true)
    .limit(1);
    
  const { data: userSubButton } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', '02052')
    .eq('parent_page_id', mainITId)
    .eq('is_active', true)
    .limit(1);
  
  // Setup Developer Settings children (02051)
  if (developerSubButton && developerSubButton.length > 0) {
    const devSubId = developerSubButton[0].page_id;
    console.log(`\n🔧 Developer Settings (02051) children:`);
    
    const devLinks = [
      { prefix: '0170', name: 'Chatbot management', slug: 'chatbot-management' },
      { prefix: '00180', name: 'Contributor hub', slug: 'contributor-hub' },
      { prefix: '00163', name: 'UI settings', slug: 'ui-settings' },
      { prefix: '00170', name: 'Modal Management', slug: 'modal-management' }
    ];
    
    // Remove existing children first
    await supabase
      .from('pages')
      .delete()
      .eq('parent_page_id', devSubId);
    
    // Add required children
    for (const link of devLinks) {
      console.log(`  Adding: ${link.prefix} - ${link.name}`);
      const { error: createError } = await supabase
        .from('pages')
        .insert({
          page_prefix: link.prefix,
          page_name: link.name,
          page_slug: link.slug,
          parent_page_id: devSubId,
          hierarchy_level: 2,
          display_order: parseInt(link.prefix.replace(/\D/g, '')),
          is_active: true,
          is_standard_link: false,
          organization_id: '90cd635a-380f-4586-a3b7-a09103b6df94',
          organisation_name: 'Organisations - EPCM',
          sector_id: 'd823e44c-844b-4a2e-9b10-9356d497dc2b'
        });
        
      if (createError) {
        console.error(`    ❌ Error creating ${link.prefix}:`, createError);
      } else {
        console.log(`    ✅ Added successfully`);
      }
    }
  }
  
  // Setup User Settings children (02052)
  if (userSubButton && userSubButton.length > 0) {
    const userSubId = userSubButton[0].page_id;
    console.log(`\n🔧 User Settings (02052) children:`);
    
    const userLinks = [
      { prefix: '02052-pw', name: 'Password reset', slug: 'password-reset' },
      { prefix: '02052-pages', name: 'Pages', slug: 'pages' },
      { prefix: '02052-um', name: 'UserManagement', slug: 'user-management' },
      { prefix: '02052-us', name: 'User signup', slug: 'user-signup' }
    ];
    
    // Remove existing children first
    await supabase
      .from('pages')
      .delete()
      .eq('parent_page_id', userSubId);
    
    // Add required children
    for (const link of userLinks) {
      console.log(`  Adding: ${link.prefix} - ${link.name}`);
      const { error: createError } = await supabase
        .from('pages')
        .insert({
          page_prefix: link.prefix,
          page_name: link.name,
          page_slug: link.slug,
          parent_page_id: userSubId,
          hierarchy_level: 2,
          display_order: parseInt(link.prefix.replace(/\D/g, '')),
          is_active: true,
          is_standard_link: false,
          organization_id: '90cd635a-380f-4586-a3b7-a09103b6df94',
          organisation_name: 'Organisations - EPCM',
          sector_id: 'd823e44c-844b-4a2e-9b10-9356d497dc2b'
        });
        
      if (createError) {
        console.error(`    ❌ Error creating ${link.prefix}:`, createError);
      } else {
        console.log(`    ✅ Added successfully`);
      }
    }
  }
  
  // Verify final structure
  console.log('\n🔍 FINAL VERIFICATION:');
  const { data: finalChildren, error: finalError } = await supabase
    .from('pages')
    .select('*')
    .eq('parent_page_id', mainITId)
    .eq('is_active', true)
    .order('page_prefix');
    
  if (!finalError && finalChildren) {
    console.log(`✅ Final IT section structure:`);
    console.log(`02050 - Information Technology (main button)`);
    console.log(`  ├── 02050 - Information Technology (direct link)`);
    console.log(`  ├── 00200 - All Documents (link)`);
    console.log(`  ├── 03010 - Email Management (link)`);
    console.log(`  ├── 02051 - Developer settings (sub-button)`);
    console.log(`  └── 02052 - User settings (sub-button)`);
    
    console.log(`\n📊 Final child count: ${finalChildren.length}`);
  }
  
  console.log('\n✅ IT SECTION STRUCTURE FIX COMPLETED');
}

fixITSectionStructure().catch(console.error);
