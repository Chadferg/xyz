/**
 * Clean Directors Fake Parents
 * 
 * Simple script to directly delete pages with fake parent ID
 */

console.log('🧹 Cleaning Directors pages with fake parent ID...');

import('./server/src/config/supabase.js').then(async (supabaseModule) => {
  const supabase = supabaseModule.default;
  
  const fakeParentId = '3b4cbf24-7909-4fcf-bac0-239c76427174';
  
  // Get all pages that reference the fake parent
  console.log('🔍 Finding pages that reference fake parent...');
  const { data: pagesWithFakeParent, error: fetchError } = await supabase
    .from('pages')
    .select('*')
    .eq('parent_page_id', fakeParentId)
    .or('page_prefix.like.%00876%,page_prefix.like.%0088%');
  
  if (fetchError) {
    console.error('❌ Error fetching pages with fake parent:', fetchError);
    return;
  }
  
  console.log(`✅ Found ${pagesWithFakeParent.length} pages that reference fake parent ID`);
  
  if (pagesWithFakeParent.length === 0) {
    console.log('🎉 No pages reference fake parent!');
    return;
  }
  
  // Display what will be updated (not deleted!)
  console.log('\n📋 Pages that reference fake parent (will update parent_page_id to NULL):');
  pagesWithFakeParent.forEach(page => {
    console.log(`  - ${page.page_prefix}: ${page.page_name} (ID: ${page.page_id})`);
  });
  
  // Update each page to remove the fake parent reference
  console.log('\n✏️  Updating pages to remove fake parent reference...');
  let updatedCount = 0;
  
  for (const page of pagesWithFakeParent) {
    console.log(`  Updating ${page.page_prefix}: ${page.page_name}...`);
    
    const { error: updateError } = await supabase
      .from('pages')
      .update({ parent_page_id: null })
      .eq('page_id', page.page_id);
    
    if (updateError) {
      console.error(`❌ Error updating ${page.page_prefix}:`, updateError);
    } else {
      console.log(`  ✅ Updated ${page.page_prefix} - removed fake parent reference`);
      updatedCount++;
    }
  }
  
  console.log(`\n✅ Updated ${updatedCount} pages to remove fake parent references`);
  
  // Verify cleanup
  console.log('\n🔍 Verifying cleanup...');
  const { data: remainingFakePages, error: verifyError } = await supabase
    .from('pages')
    .select('*')
    .eq('parent_page_id', fakeParentId)
    .or('page_prefix.like.%00876%,page_prefix.like.%0088%');
  
  if (verifyError) {
    console.error('❌ Error verifying cleanup:', verifyError);
    return;
  }
  
  console.log(`✅ Verification complete: ${remainingFakePages.length} pages still reference fake parent`);
  
  if (remainingFakePages.length === 0) {
    console.log('🎉 All fake parent relationships have been successfully removed!');
    console.log('   The accordion should now display the correct hierarchy structure.');
  } else {
    console.log('⚠️  Some pages still reference fake parent.');
    remainingFakePages.forEach(page => {
      console.log(`  - ${page.page_prefix}: ${page.page_name}`);
    });
  }
  
  console.log('\n📋 Next steps:');
  console.log('1. Restart the development servers');
  console.log('2. Test the accordion to verify the Directors section structure');
});
