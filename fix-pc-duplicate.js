import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

async function fixPCDuplicate() {
  console.log('🔧 FIXING PROJECT CONTROLS DUPLICATE ENTRY');
  console.log('==========================================');
  
  // Get main Project Controls section
  const { data: mainPC, error: mainError } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', '02000')
    .eq('is_active', true)
    .is('parent_page_id', null)
    .limit(1);
    
  if (mainError) {
    console.error('Error fetching main Project Controls section:', mainError);
    return;
  }
    
  if (!mainPC || mainPC.length === 0) {
    console.log('❌ No main Project Controls section found');
    return;
  }
  
  const mainPCPage = mainPC[0];
  const mainPCId = mainPCPage.page_id;
  console.log(`✅ Main Project Controls Section: ${mainPCPage.page_name} (ID: ${mainPCId})`);
  
  // Get all children
  const { data: children, error: childrenError } = await supabase
    .from('pages')
    .select('*')
    .eq('parent_page_id', mainPCId)
    .eq('is_active', true)
    .order('page_prefix');
    
  if (childrenError) {
    console.error('Error fetching children:', childrenError);
    return;
  }
    
  console.log(`📊 Found ${children.length} children`);
  
  // Find duplicate 02000 entries
  const duplicate02000 = children.filter(child => 
    child.page_prefix === '02000' && !child.is_standard_link
  );
  
  if (duplicate02000.length > 0) {
    console.log(`\n⚠️  Found ${duplicate02000.length} duplicate 02000 entries`);
    
    for (const duplicate of duplicate02000) {
      console.log(`\nAnalyzing duplicate 02000 (ID: ${duplicate.page_id}):`);
      
      // Check if this duplicate has children
      const { data: grandChildren } = await supabase
        .from('pages')
        .select('*')
        .eq('parent_page_id', duplicate.page_id)
        .eq('is_active', true);
        
      console.log(`  Name: ${duplicate.page_name}`);
      console.log(`  Has children: ${grandChildren && grandChildren.length > 0}`);
      
      if (grandChildren && grandChildren.length > 0) {
        console.log(`  📋 Found ${grandChildren.length} children - moving them to main Project Controls:`);
        // Move children to main Project Controls section
        for (const grandChild of grandChildren) {
          console.log(`    Moving ${grandChild.page_prefix} - ${grandChild.page_name}`);
          const { error: updateError } = await supabase
            .from('pages')
            .update({ parent_page_id: mainPCId })
            .eq('page_id', grandChild.page_id);
            
          if (updateError) {
            console.error(`      ❌ Error moving child:`, updateError);
          } else {
            console.log(`      ✅ Moved successfully`);
          }
        }
      }
      
      // Delete the duplicate 02000 entry
      console.log(`  🗑️  Deleting duplicate 02000 entry (ID: ${duplicate.page_id})`);
      const { error: deleteError } = await supabase
        .from('pages')
        .delete()
        .eq('page_id', duplicate.page_id);
        
      if (deleteError) {
        console.error(`    ❌ Error deleting duplicate:`, deleteError);
      } else {
        console.log(`    ✅ Duplicate deleted successfully`);
      }
    }
  } else {
    console.log('✅ No duplicate 02000 entries found');
  }
  
  // Verify the fix
  console.log('\n🔍 VERIFYING FIX:');
  const { data: finalChildren, error: finalError } = await supabase
    .from('pages')
    .select('*')
    .eq('parent_page_id', mainPCId)
    .eq('is_active', true)
    .order('page_prefix');
    
  if (!finalError && finalChildren) {
    const finalDuplicate02000 = finalChildren.filter(child => 
      child.page_prefix === '02000' && !child.is_standard_link
    );
    console.log(`✅ Duplicate 02000 entries after fix: ${finalDuplicate02000.length}`);
    
    console.log(`\n📋 Final Project Controls structure:`);
    console.log(`02000 - Project Controls (main button)`);
    console.log(`  ├── 02000 - Project Controls (direct link)`);
    
    // Show standard links
    const standardLinks = finalChildren.filter(child => child.is_standard_link);
    standardLinks.forEach(link => {
      console.log(`  ├── ${link.page_prefix} - ${link.page_name} (standard link)`);
    });
    
    // Show sub-buttons
    const subButtons = finalChildren.filter(child => 
      !child.is_standard_link && child.page_prefix !== '02000'
    );
    subButtons.forEach((subButton, index) => {
      console.log(`  └── ${subButton.page_prefix} - ${subButton.page_name} (sub-button)`);
    });
  }
  
  console.log('\n✅ PROJECT CONTROLS DUPLICATE FIX COMPLETED');
}

fixPCDuplicate().catch(console.error);
