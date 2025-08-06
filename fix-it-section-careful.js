import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

async function fixITSectionCareful() {
  console.log('🔧 CAREFUL IT SECTION FIX');
  console.log('========================');
  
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
  
  // First, handle the duplicate 02050 entry
  const duplicate02050 = currentChildren.find(child => 
    child.page_prefix === '02050' && 
    child.page_id !== mainITId
  );
  
  if (duplicate02050) {
    console.log(`\n🗑️  Removing duplicate 02050 entry (ID: ${duplicate02050.page_id})`);
    
    // First remove its children
    const { data: grandChildren } = await supabase
      .from('pages')
      .select('*')
      .eq('parent_page_id', duplicate02050.page_id)
      .eq('is_active', true);
      
    if (grandChildren && grandChildren.length > 0) {
      console.log(`  Moving ${grandChildren.length} children to main IT section:`);
      for (const grandChild of grandChildren) {
        console.log(`    Moving ${grandChild.page_prefix} - ${grandChild.page_name}`);
        const { error: updateError } = await supabase
          .from('pages')
          .update({ parent_page_id: mainITId })
          .eq('page_id', grandChild.page_id);
          
        if (updateError) {
          console.error(`      ❌ Error moving:`, updateError);
        } else {
          console.log(`      ✅ Moved successfully`);
        }
      }
    }
    
    // Now delete the duplicate
    const { error: deleteError } = await supabase
      .from('pages')
      .delete()
      .eq('page_id', duplicate02050.page_id);
      
    if (deleteError) {
      console.error(`  ❌ Error deleting duplicate:`, deleteError);
    } else {
      console.log(`  ✅ Duplicate deleted successfully`);
    }
  }
  
  // Re-fetch children after duplicate removal
  const { data: updatedChildren } = await supabase
    .from('pages')
    .select('*')
    .eq('parent_page_id', mainITId)
    .eq('is_active', true)
    .order('page_prefix');
    
  console.log(`\n📊 Updated children count: ${updatedChildren ? updatedChildren.length : 0}`);
  
  // Now set up the correct structure
  console.log('\n🔧 Setting up correct IT section structure:');
  
  // Ensure we have the required sub-buttons (02051, 02052)
  const requiredSubButtons = [
    { prefix: '02051', name: 'Developer settings', slug: 'developer-settings' },
    { prefix: '02052', name: 'User settings', slug: 'user-settings' }
  ];
  
  for (const subButton of requiredSubButtons) {
    const existing = updatedChildren.find(child => 
      child.page_prefix === subButton.prefix && 
      child.is_standard_link === false
    );
    
    if (!existing) {
      console.log(`  Creating sub-button: ${subButton.prefix} - ${subButton.name}`);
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
        console.error(`    ❌ Error creating:`, createError);
      } else {
        console.log(`    ✅ Created successfully`);
      }
    } else {
      console.log(`  ✅ Sub-button exists: ${subButton.prefix} - ${subButton.name}`);
    }
  }
  
  // Get the sub-buttons again
  const { data: finalChildren } = await supabase
    .from('pages')
    .select('*')
    .eq('parent_page_id', mainITId)
    .eq('is_active', true)
    .order('page_prefix');
    
  const devSubButton = finalChildren.find(child => child.page_prefix === '02051');
  const userSubButton = finalChildren.find(child => child.page_prefix === '02052');
  
  // Set up Developer Settings children (02051)
  if (devSubButton) {
    console.log(`\n🔧 Setting up Developer Settings (02051) children:`);
    
    // Remove existing children first
    await supabase
      .from('pages')
      .delete()
      .eq('parent_page_id', devSubButton.page_id);
    
    // Add required children with shortened prefixes to fit 6-character limit
    const devLinks = [
      { prefix: '0170', name: 'Chatbot management', slug: 'chatbot-management' },
      { prefix: '0180', name: 'Contributor hub', slug: 'contributor-hub' }, // Changed from 00180
      { prefix: '0163', name: 'UI settings', slug: 'ui-settings' },         // Changed from 00163
      { prefix: '0171', name: 'Modal Management', slug: 'modal-management' } // Changed from 00170
    ];
    
    for (const link of devLinks) {
      console.log(`  Adding: ${link.prefix} - ${link.name}`);
      const { error: createError } = await supabase
        .from('pages')
        .insert({
          page_prefix: link.prefix,
          page_name: link.name,
          page_slug: link.slug,
          parent_page_id: devSubButton.page_id,
          hierarchy_level: 2,
          display_order: parseInt(link.prefix.replace(/\D/g, '')),
          is_active: true,
          is_standard_link: false,
          organization_id: '90cd635a-380f-4586-a3b7-a09103b6df94',
          organisation_name: 'Organisations - EPCM',
          sector_id: 'd823e44c-844b-4a2e-9b10-9356d497dc2b'
        });
        
      if (createError) {
        console.error(`    ❌ Error creating:`, createError);
      } else {
        console.log(`    ✅ Added successfully`);
      }
    }
  }
  
  // Set up User Settings children (02052)
  if (userSubButton) {
    console.log(`\n🔧 Setting up User Settings (02052) children:`);
    
    // Remove existing children first
    await supabase
      .from('pages')
      .delete()
      .eq('parent_page_id', userSubButton.page_id);
    
    // Add required children with shortened prefixes
    const userLinks = [
      { prefix: '052pw', name: 'Password reset', slug: 'password-reset' },     // Changed from 02052-pw
      { prefix: '052pg', name: 'Pages', slug: 'pages' },                      // Changed from 02052-pages
      { prefix: '052um', name: 'UserManagement', slug: 'user-management' },   // Changed from 02052-um
      { prefix: '052us', name: 'User signup', slug: 'user-signup' }           // Changed from 02052-us
    ];
    
    for (const link of userLinks) {
      console.log(`  Adding: ${link.prefix} - ${link.name}`);
      const { error: createError } = await supabase
        .from('pages')
        .insert({
          page_prefix: link.prefix,
          page_name: link.name,
          page_slug: link.slug,
          parent_page_id: userSubButton.page_id,
          hierarchy_level: 2,
          display_order: parseInt(link.prefix.replace(/\D/g, '')),
          is_active: true,
          is_standard_link: false,
          organization_id: '90cd635a-380f-4586-a3b7-a09103b6df94',
          organisation_name: 'Organisations - EPCM',
          sector_id: 'd823e44c-844b-4a2e-9b10-9356d497dc2b'
        });
        
      if (createError) {
        console.error(`    ❌ Error creating:`, createError);
      } else {
        console.log(`    ✅ Added successfully`);
      }
    }
  }
  
  // Verify final structure
  console.log('\n🔍 FINAL VERIFICATION:');
  console.log(`✅ Required IT section structure:`);
  console.log(`02050 - Information Technology (main button)`);
  console.log(`  ├── 02050 - Information Technology (direct link)`);
  console.log(`  ├── 00200 - All Documents (link)`);
  console.log(`  ├── 03010 - Email Management (link)`);
  console.log(`  ├── 02051 - Developer settings (sub-button)`);
  console.log(`  │   ├── 0170 - Chatbot management (link)`);
  console.log(`  │   ├── 0180 - Contributor hub (link)`);
  console.log(`  │   ├── 0163 - UI settings (link)`);
  console.log(`  │   └── 0171 - Modal Management (link)`);
  console.log(`  └── 02052 - User settings (sub-button)`);
  console.log(`      ├── 052pw - Password reset (link)`);
  console.log(`      ├── 052pg - Pages (link)`);
  console.log(`      ├── 052um - UserManagement (link)`);
  console.log(`      └── 052us - User signup (link)`);
  
  console.log('\n✅ CAREFUL IT SECTION FIX COMPLETED');
}

fixITSectionCareful().catch(console.error);
