import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

async function fixDesignComprehensive() {
  console.log('🔧 COMPREHENSIVE DESIGN SECTION FIX');
  console.log('===================================');
  
  // Get main Design section
  const { data: mainDesign, error: mainError } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', '00800')
    .eq('is_active', true)
    .is('parent_page_id', null)
    .limit(1);
    
  if (mainError) {
    console.error('Error fetching main Design section:', mainError);
    return;
  }
    
  if (!mainDesign || mainDesign.length === 0) {
    console.log('❌ No main Design section found');
    return;
  }
  
  const mainDesignPage = mainDesign[0];
  const mainDesignId = mainDesignPage.page_id;
  console.log(`✅ Main Design Section: ${mainDesignPage.page_name} (ID: ${mainDesignId})`);
  
  // Get all children of main Design
  const { data: children, error: childrenError } = await supabase
    .from('pages')
    .select('*')
    .eq('parent_page_id', mainDesignId)
    .eq('is_active', true)
    .order('page_prefix');
    
  if (childrenError) {
    console.error('Error fetching children:', childrenError);
    return;
  }
    
  console.log(`📊 Found ${children.length} children`);
  
  // Separate different types of children
  const standardLinks = children.filter(child => child.is_standard_link);
  const subButtons = children.filter(child => !child.is_standard_link);
  
  console.log(`\n📋 Child breakdown:`);
  console.log(`  Standard Links: ${standardLinks.length}`);
  console.log(`  Sub-buttons: ${subButtons.length}`);
  
  // Remove duplicate standard links
  const duplicateStandardLinks = [];
  const seenStandardLinks = new Set();
  
  for (const link of standardLinks) {
    const key = `${link.page_prefix}-${link.page_name}`;
    if (seenStandardLinks.has(key)) {
      duplicateStandardLinks.push(link);
    } else {
      seenStandardLinks.add(key);
    }
  }
  
  if (duplicateStandardLinks.length > 0) {
    console.log(`\n🗑️  Removing ${duplicateStandardLinks.length} duplicate standard links:`);
    for (const duplicate of duplicateStandardLinks) {
      console.log(`  Deleting: ${duplicate.page_prefix} - ${duplicate.page_name} (ID: ${duplicate.page_id})`);
      const { error: deleteError } = await supabase
        .from('pages')
        .delete()
        .eq('page_id', duplicate.page_id);
        
      if (deleteError) {
        console.error(`    ❌ Error deleting:`, deleteError);
      } else {
        console.log(`    ✅ Deleted successfully`);
      }
    }
  }
  
  // Handle duplicate 00800 sub-buttons
  const designSubButtons = subButtons.filter(child => child.page_prefix === '00800');
  if (designSubButtons.length > 0) {
    console.log(`\n⚠️  Found ${designSubButtons.length} 00800 sub-buttons:`);
    
    for (const designSub of designSubButtons) {
      console.log(`  Analyzing 00800 sub-button (ID: ${designSub.page_id}):`);
      
      // Check if this 00800 sub-button has children
      const { data: grandChildren } = await supabase
        .from('pages')
        .select('*')
        .eq('parent_page_id', designSub.page_id)
        .eq('is_active', true);
        
      if (grandChildren && grandChildren.length > 0) {
        console.log(`    Has ${grandChildren.length} children - moving them:`);
        // Move children to main Design section
        for (const grandChild of grandChildren) {
          console.log(`      Moving ${grandChild.page_prefix} - ${grandChild.page_name}`);
          const { error: updateError } = await supabase
            .from('pages')
            .update({ parent_page_id: mainDesignId })
            .eq('page_id', grandChild.page_id);
            
          if (updateError) {
            console.error(`        ❌ Error moving:`, updateError);
          } else {
            console.log(`        ✅ Moved successfully`);
          }
        }
      }
      
      // Delete the 00800 sub-button itself
      console.log(`    Deleting 00800 sub-button (ID: ${designSub.page_id})`);
      const { error: deleteError } = await supabase
        .from('pages')
        .delete()
        .eq('page_id', designSub.page_id);
        
      if (deleteError) {
        console.error(`      ❌ Error deleting:`, deleteError);
      } else {
        console.log(`      ✅ Deleted successfully`);
      }
    }
  }
  
  // Verify the final structure
  console.log('\n🔍 FINAL VERIFICATION:');
  const { data: finalChildren, error: finalError } = await supabase
    .from('pages')
    .select('*')
    .eq('parent_page_id', mainDesignId)
    .eq('is_active', true)
    .order('page_prefix');
    
  if (!finalError && finalChildren) {
    const finalStandardLinks = finalChildren.filter(child => child.is_standard_link);
    const finalSubButtons = finalChildren.filter(child => !child.is_standard_link);
    const finalDesignSubButtons = finalSubButtons.filter(child => child.page_prefix === '00800');
    
    console.log(`✅ Final structure:`);
    console.log(`  Total children: ${finalChildren.length}`);
    console.log(`  Standard links: ${finalStandardLinks.length}`);
    console.log(`  Sub-buttons: ${finalSubButtons.length}`);
    console.log(`  00800 sub-buttons: ${finalDesignSubButtons.length}`);
    
    console.log(`\n📋 Corrected Design structure:`);
    console.log(`00800 - Design (main button)`);
    console.log(`  ├── 00800 - Design (direct link)`);
    
    // Show standard links
    finalStandardLinks.forEach(link => {
      console.log(`  ├── ${link.page_prefix} - ${link.page_name} (standard link)`);
    });
    
    // Show sub-buttons
    finalSubButtons.forEach((subButton, index) => {
      if (subButton.page_prefix !== '00800') { // Skip the main link
        console.log(`  └── ${subButton.page_prefix} - ${subButton.page_name} (sub-button)`);
      }
    });
  }
  
  console.log('\n✅ COMPREHENSIVE DESIGN SECTION FIX COMPLETED');
}

fixDesignComprehensive().catch(console.error);
