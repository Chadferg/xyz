/**
 * Clean Duplicate Directors Entries
 * 
 * Remove duplicate Director page entries that create circular references
 */

console.log('🧹 Cleaning duplicate Directors entries...');

import('./server/src/config/supabase.js').then(async (supabaseModule) => {
  const supabase = supabaseModule.default;
  
  // Get all Directors pages
  console.log('🔍 Finding all Directors pages...');
  const { data: allDirectorsPages, error: fetchError } = await supabase
    .from('pages')
    .select('*')
    .or('page_prefix.like.%00876%,page_prefix.like.%0088%')
    .order('page_prefix, parent_page_id');
  
  if (fetchError) {
    console.error('❌ Error fetching Directors pages:', fetchError);
    return;
  }
  
  console.log(`✅ Found ${allDirectorsPages.length} Directors pages`);
  
  // Group by page prefix
  const pagesByPrefix = {};
  allDirectorsPages.forEach(page => {
    if (!pagesByPrefix[page.page_prefix]) {
      pagesByPrefix[page.page_prefix] = [];
    }
    pagesByPrefix[page.page_prefix].push(page);
  });
  
  console.log('\n📊 Analysis by page prefix:');
  Object.keys(pagesByPrefix).forEach(prefix => {
    const pages = pagesByPrefix[prefix];
    console.log(`  ${prefix}: ${pages.length} entries`);
    pages.forEach(page => {
      console.log(`    └── ID: ${page.page_id.substring(0,8)}... | Name: ${page.page_name} | Parent: ${page.parent_page_id ? page.parent_page_id.substring(0,8) + '...' : 'NULL'}`);
    });
  });
  
  // Identify pages to delete (those that reference other pages with the same prefix)
  const pagesToDelete = [];
  
  Object.keys(pagesByPrefix).forEach(prefix => {
    const pages = pagesByPrefix[prefix];
    if (pages.length > 1) {
      // Keep the one with NULL parent, delete the others
      const nullParentPage = pages.find(page => page.parent_page_id === null);
      const pagesWithParents = pages.filter(page => page.parent_page_id !== null);
      
      if (nullParentPage) {
        console.log(`\n✅ Keeping ${prefix}: ${nullParentPage.page_name} (NULL parent)`);
        pagesWithParents.forEach(page => {
          console.log(`  ❌ Will delete ${prefix}: ${page.page_name} (has parent)`);
          pagesToDelete.push(page);
        });
      } else {
        // If no NULL parent, keep the first one and delete the rest
        console.log(`\n⚠️  No NULL parent found for ${prefix}`);
        pages.slice(1).forEach(page => {
          console.log(`  ❌ Will delete ${prefix}: ${page.page_name}`);
          pagesToDelete.push(page);
        });
      }
    }
  });
  
  if (pagesToDelete.length === 0) {
    console.log('\n🎉 No duplicate pages to delete!');
    return;
  }
  
  console.log(`\n🗑️  Deleting ${pagesToDelete.length} duplicate pages...`);
  let deletedCount = 0;
  
  for (const page of pagesToDelete) {
    console.log(`  Deleting ${page.page_prefix}: ${page.page_name} (ID: ${page.page_id.substring(0,8)}...)`);
    
    const { error: deleteError } = await supabase
      .from('pages')
      .delete()
      .eq('page_id', page.page_id);
    
    if (deleteError) {
      console.error(`❌ Error deleting ${page.page_prefix}:`, deleteError);
    } else {
      console.log(`  ✅ Deleted ${page.page_prefix}`);
      deletedCount++;
    }
  }
  
  console.log(`\n✅ Deleted ${deletedCount} duplicate pages`);
  
  // Verify cleanup
  console.log('\n🔍 Verifying cleanup...');
  const { data: remainingPages, error: verifyError } = await supabase
    .from('pages')
    .select('*')
    .or('page_prefix.like.%00876%,page_prefix.like.%0088%')
    .order('page_prefix');
  
  if (verifyError) {
    console.error('❌ Error verifying cleanup:', verifyError);
    return;
  }
  
  console.log(`✅ Verification complete: ${remainingPages.length} Directors pages remaining`);
  
  // Group remaining pages by prefix
  const remainingByPrefix = {};
  remainingPages.forEach(page => {
    if (!remainingByPrefix[page.page_prefix]) {
      remainingByPrefix[page.page_prefix] = [];
    }
    remainingByPrefix[page.page_prefix].push(page);
  });
  
  console.log('\n📋 Final state:');
  Object.keys(remainingByPrefix).forEach(prefix => {
    const pages = remainingByPrefix[prefix];
    console.log(`  ${prefix}: ${pages.length} entries`);
    pages.forEach(page => {
      console.log(`    └── ${page.page_name} (parent: ${page.parent_page_id || 'NULL'})`);
    });
  });
  
  console.log('\n📋 Next steps:');
  console.log('1. Restart the development servers');
  console.log('2. Test the accordion to verify the Directors section structure');
});
