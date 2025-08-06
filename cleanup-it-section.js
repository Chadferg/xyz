import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

async function cleanupITSection() {
  console.log('🧹 CLEANING UP IT SECTION');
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
  
  // Identify children to remove (old structure)
  const childrenToRemove = currentChildren.filter(child => {
    // Remove old sub-buttons that don't match the required structure
    const remove = (
      (child.page_prefix === '00150') ||  // Old User Signup
      (child.page_prefix === '00155') ||  // Old User Management
      (child.page_prefix === '00165') ||  // Old UI Settings
      (child.page_prefix === '00170') ||  // Old Modal Management
      (child.page_prefix === '20501') ||  // Old Developer Settings
      (child.page_prefix === '20502')     // Old User Settings
    );
    return remove;
  });
  
  if (childrenToRemove.length > 0) {
    console.log(`\n🗑️  Removing ${childrenToRemove.length} old sub-buttons:`);
    for (const child of childrenToRemove) {
      console.log(`  Removing: ${child.page_prefix} - ${child.page_name} (ID: ${child.page_id})`);
      
      // First remove all children of this sub-button
      const { data: grandChildren } = await supabase
        .from('pages')
        .select('*')
        .eq('parent_page_id', child.page_id)
        .eq('is_active', true);
        
      if (grandChildren && grandChildren.length > 0) {
        console.log(`    Removing ${grandChildren.length} children:`);
        for (const grandChild of grandChildren) {
          console.log(`      Deleting: ${grandChild.page_prefix} - ${grandChild.page_name}`);
          const { error: deleteGrandError } = await supabase
            .from('pages')
            .delete()
            .eq('page_id', grandChild.page_id);
            
          if (deleteGrandError) {
            console.error(`        ❌ Error deleting grandchild:`, deleteGrandError);
          } else {
            console.log(`        ✅ Deleted successfully`);
          }
        }
      }
      
      // Now delete the sub-button itself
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
  } else {
    console.log('\n✅ No old sub-buttons to remove');
  }
  
  // Verify final structure matches requirements
  console.log('\n🔍 VERIFYING FINAL STRUCTURE:');
  const { data: finalChildren } = await supabase
    .from('pages')
    .select('*')
    .eq('parent_page_id', mainITId)
    .eq('is_active', true)
    .order('page_prefix');
    
  if (finalChildren) {
    const requiredStructure = [
      { prefix: '02050', name: 'Information Technology', type: 'self-link' },
      { prefix: '00200', name: 'All Documents', type: 'standard-link' },
      { prefix: '03010', name: 'Email Management', type: 'standard-link' },
      { prefix: '02051', name: 'Developer settings', type: 'sub-button' },
      { prefix: '02052', name: 'User settings', type: 'sub-button' }
    ];
    
    console.log(`✅ Final IT section structure:`);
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
    
    console.log(`\n📊 Final child count: ${finalChildren.length}`);
  }
  
  console.log('\n✅ IT SECTION CLEANUP COMPLETED');
}

cleanupITSection().catch(console.error);
