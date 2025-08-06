import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

async function fixDesignDuplicate() {
  console.log('🔧 FIXING DESIGN SECTION DUPLICATE ENTRIES');
  console.log('==========================================');
  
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
  console.log(`✅ Main Design Section: ${mainDesignPage.page_name} (ID: ${mainDesignPage.page_id})`);
  
  // Get all children of main Design
  const { data: children, error: childrenError } = await supabase
    .from('pages')
    .select('*')
    .eq('parent_page_id', mainDesignPage.page_id)
    .eq('is_active', true)
    .order('page_prefix');
    
  if (childrenError) {
    console.error('Error fetching children:', childrenError);
    return;
  }
    
  console.log(`📊 Found ${children.length} children`);
  
  // Find duplicate 00800 entries
  const duplicate00800 = children.filter(child => 
    child.page_prefix === '00800' && !child.is_standard_link
  );
  
  if (duplicate00800.length > 0) {
    console.log(`\n⚠️  Found ${duplicate00800.length} duplicate 00800 entries`);
    
    // Check if the duplicate has children (which would make it a valid sub-button)
    for (const duplicate of duplicate00800) {
      const { data: grandChildren } = await supabase
        .from('pages')
        .select('*')
        .eq('parent_page_id', duplicate.page_id)
        .eq('is_active', true);
        
      console.log(`\nAnalyzing duplicate 00800 (ID: ${duplicate.page_id}):`);
      console.log(`  Name: ${duplicate.page_name}`);
      console.log(`  Has children: ${grandChildren && grandChildren.length > 0}`);
      
      if (grandChildren && grandChildren.length > 0) {
        console.log(`  📋 Found ${grandChildren.length} children - checking if they should be moved:`);
        // Move children to main Design section
        for (const grandChild of grandChildren) {
          console.log(`    Moving ${grandChild.page_prefix} - ${grandChild.page_name} to main Design`);
          const { error: updateError } = await supabase
            .from('pages')
            .update({ parent_page_id: mainDesignPage.page_id })
            .eq('page_id', grandChild.page_id);
            
          if (updateError) {
            console.error(`      ❌ Error moving child:`, updateError);
          } else {
            console.log(`      ✅ Moved successfully`);
          }
        }
      }
      
      // Delete the duplicate 00800 entry
      console.log(`  🗑️  Deleting duplicate 00800 entry (ID: ${duplicate.page_id})`);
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
    console.log('✅ No duplicate 00800 entries found');
  }
  
  // Verify the fix
  console.log('\n🔍 VERIFYING FIX:');
  const { data: finalChildren, error: finalError } = await supabase
    .from('pages')
    .select('*')
    .eq('parent_page_id', mainDesignPage.page_id)
    .eq('is_active', true)
    .order('page_prefix');
    
  if (!finalError && finalChildren) {
    console.log(`✅ Final children count: ${finalChildren.length}`);
    const finalDuplicate00800 = finalChildren.filter(child => 
      child.page_prefix === '00800' && !child.is_standard_link
    );
    console.log(`✅ Duplicate 00800 entries after fix: ${finalDuplicate00800.length}`);
    
    console.log('\n📋 Final structure:');
    console.log(`00800 - Design (main button)`);
    finalChildren.forEach(child => {
      if (child.is_standard_link) {
        console.log(`  ├── ${child.page_prefix} - ${child.page_name} (standard link)`);
      } else {
        console.log(`  └── ${child.page_prefix} - ${child.page_name} (sub-button)`);
      }
    });
  }
  
  console.log('\n✅ DESIGN SECTION DUPLICATE FIX COMPLETED');
}

fixDesignDuplicate().catch(console.error);
