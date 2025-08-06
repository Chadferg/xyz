/**
 * Fix Directors Parent Relationships
 * 
 * This script fixes the incorrect parent_page_id relationships for Directors pages
 * by removing the fake parent ID and keeping only the real parent relationships.
 */

console.log('🔧 Fixing Directors Parent Relationships...');

import('./server/src/config/supabase.js').then(async (supabaseModule) => {
  const supabase = supabaseModule.default;
  
  // Get all Directors pages
  console.log('🔍 Fetching Directors pages...');
  const { data: directorsPages, error: fetchError } = await supabase
    .from('pages')
    .select('*')
    .or('page_prefix.like.%00876%,page_prefix.like.%0088%')
    .order('page_prefix, parent_page_id');
  
  if (fetchError) {
    console.error('❌ Error fetching Directors pages:', fetchError);
    return;
  }
  
  console.log(`✅ Found ${directorsPages.length} Directors pages`);
  
  // Group pages by prefix to identify duplicates
  const pagesByPrefix = {};
  directorsPages.forEach(page => {
    if (!pagesByPrefix[page.page_prefix]) {
      pagesByPrefix[page.page_prefix] = [];
    }
    pagesByPrefix[page.page_prefix].push(page);
  });
  
  console.log('📊 Page analysis:');
  Object.keys(pagesByPrefix).forEach(prefix => {
    const pages = pagesByPrefix[prefix];
    console.log(`  - ${prefix}: ${pages.length} entries`);
    pages.forEach(page => {
      console.log(`    └── ${page.page_name} (parent: ${page.parent_page_id || 'NULL'})`);
    });
  });
  
  // Identify pages with the fake parent ID
  const fakeParentId = '3b4cbf24-7909-4fcf-bac0-239c76427174';
  const pagesWithFakeParent = directorsPages.filter(page => page.parent_page_id === fakeParentId);
  
  console.log(`\n⚠️  Found ${pagesWithFakeParent.length} pages with fake parent ID: ${fakeParentId}`);
  
  // Check if the fake parent actually exists
  console.log('🔍 Checking if fake parent exists...');
  const { data: fakeParentExists, error: checkError } = await supabase
    .from('pages')
    .select('page_id')
    .eq('page_id', fakeParentId);
  
  if (checkError) {
    console.error('❌ Error checking fake parent:', checkError);
    return;
  }
  
  console.log(`✅ Fake parent exists: ${fakeParentExists && fakeParentExists.length > 0 ? 'YES' : 'NO'}`);
  
  // Fix the data by removing fake parent references
  console.log('\n🔧 Fixing data - removing fake parent references...');
  let fixedCount = 0;
  
  for (const page of pagesWithFakeParent) {
    // For pages that have both real and fake parents, remove the fake one
    const pagesWithSamePrefix = pagesByPrefix[page.page_prefix];
    if (pagesWithSamePrefix.length > 1) {
      // Keep only the entry with the real parent (not the fake one)
      const realParentPage = pagesWithSamePrefix.find(p => p.parent_page_id !== fakeParentId);
      if (realParentPage) {
        console.log(`  🔄 Keeping real parent for ${page.page_prefix}: ${page.page_name}`);
        console.log(`     Real parent: ${realParentPage.parent_page_id}`);
        console.log(`     Removing fake parent entry...`);
        
        // Delete the entry with fake parent
        const { error: deleteError } = await supabase
          .from('pages')
          .delete()
          .eq('page_id', page.page_id);
        
        if (deleteError) {
          console.error(`❌ Error deleting fake parent entry for ${page.page_prefix}:`, deleteError);
        } else {
          console.log(`  ✅ Removed fake parent entry for ${page.page_prefix}`);
          fixedCount++;
        }
      }
    } else {
      // For pages with only fake parent, we should investigate
      // But in this case, we know they should have null parent
      console.log(`  ⚠️  Page ${page.page_prefix} has only fake parent - checking if it should be null...`);
      console.log(`     ${page.page_name} (parent: ${page.parent_page_id})`);
      
      // Check if this is a main Director page that should have null parent
      if (page.page_prefix === '00876' || page.page_prefix === '00880') {
        console.log(`     🔄 Updating to null parent...`);
        const { error: updateError } = await supabase
          .from('pages')
          .update({ parent_page_id: null })
          .eq('page_id', page.page_id);
        
        if (updateError) {
          console.error(`❌ Error updating parent to null for ${page.page_prefix}:`, updateError);
        } else {
          console.log(`  ✅ Updated ${page.page_prefix} to have null parent`);
          fixedCount++;
        }
      }
    }
  }
  
  console.log(`\n✅ Fixed ${fixedCount} pages with fake parent relationships`);
  
  // Verify the fix
  console.log('\n🔍 Verifying fix...');
  const { data: remainingFakePages, error: verifyError } = await supabase
    .from('pages')
    .select('*')
    .or('page_prefix.like.%00876%,page_prefix.like.%0088%')
    .eq('parent_page_id', fakeParentId);
  
  if (verifyError) {
    console.error('❌ Error verifying fix:', verifyError);
    return;
  }
  
  console.log(`✅ Verification complete: ${remainingFakePages.length} pages still reference fake parent`);
  
  if (remainingFakePages.length === 0) {
    console.log('🎉 All fake parent relationships have been successfully removed!');
    console.log('   The accordion should now display the correct hierarchy structure.');
  } else {
    console.log('⚠️  Some pages still reference fake parent.');
    console.log('   Manual cleanup may be required.');
    remainingFakePages.forEach(page => {
      console.log(`  - ${page.page_prefix}: ${page.page_name}`);
    });
  }
  
  console.log('\n📋 Next steps:');
  console.log('1. Restart the development servers');
  console.log('2. Test the accordion to verify the Directors section structure');
  console.log('3. If issues persist, check the API transformation logic');
});
