import('./server/src/config/supabase.js').then(async (supabaseModule) => {
  const supabase = supabaseModule.default;
  
  console.log('🧹 Cleaning duplicate Contracts entries...');
  
  // Find all Contracts pages
  const { data: allContractsPages, error: fetchError } = await supabase
    .from('pages')
    .select('*')
    .eq('is_active', true)
    .or('page_prefix.like.%00400%,page_prefix.like.%00425%,page_prefix.like.%00435%')
    .order('page_prefix,created_at');
  
  if (fetchError) {
    console.error('❌ Error fetching Contracts pages:', fetchError);
    return;
  }
  
  if (!allContractsPages || allContractsPages.length === 0) {
    console.log('✅ No Contracts pages found');
    return;
  }
  
  console.log(`✅ Found ${allContractsPages.length} Contracts pages`);
  
  // Group by page prefix
  const groupedByPrefix = {};
  allContractsPages.forEach(page => {
    if (!groupedByPrefix[page.page_prefix]) {
      groupedByPrefix[page.page_prefix] = [];
    }
    groupedByPrefix[page.page_prefix].push(page);
  });
  
  console.log('\n📊 Analysis by page prefix:');
  Object.keys(groupedByPrefix).forEach(prefix => {
    console.log(`  ${prefix}: ${groupedByPrefix[prefix].length} entries`);
    groupedByPrefix[prefix].forEach(page => {
      console.log(`    └── ID: ${page.page_id.substring(0,8)}... | Name: ${page.page_name} | Parent: ${page.parent_page_id ? page.parent_page_id.substring(0,8) + '...' : 'NULL'}`);
    });
  });
  
  // Identify pages to delete (those with parents, keeping only NULL parent pages)
  const pagesToDelete = [];
  const pagesToKeep = [];
  
  Object.keys(groupedByPrefix).forEach(prefix => {
    const pages = groupedByPrefix[prefix];
    if (pages.length > 1) {
      // Multiple entries - keep the one with NULL parent
      const nullParentPage = pages.find(page => page.parent_page_id === null);
      const pagesWithParents = pages.filter(page => page.parent_page_id !== null);
      
      if (nullParentPage) {
        pagesToKeep.push(nullParentPage);
        console.log(`\n✅ Keeping ${prefix}: ${nullParentPage.page_name} (NULL parent)`);
        pagesWithParents.forEach(page => {
          pagesToDelete.push(page);
          console.log(`  ❌ Will delete ${prefix}: ${page.page_name} (has parent)`);
        });
      } else {
        // All have parents - keep the first one
        pagesToKeep.push(pages[0]);
        console.log(`\n✅ Keeping ${prefix}: ${pages[0].page_name} (first entry)`);
        for (let i = 1; i < pages.length; i++) {
          pagesToDelete.push(pages[i]);
          console.log(`  ❌ Will delete ${prefix}: ${pages[i].page_name} (duplicate)`);
        }
      }
    } else {
      // Single entry - keep it
      pagesToKeep.push(pages[0]);
      console.log(`\n✅ Keeping ${prefix}: ${pages[0].page_name} (single entry)`);
    }
  });
  
  if (pagesToDelete.length === 0) {
    console.log('\n✅ No duplicate pages to delete');
    return;
  }
  
  // Delete duplicate pages
  console.log(`\n🗑️  Deleting ${pagesToDelete.length} duplicate pages...`);
  for (const page of pagesToDelete) {
    console.log(`  Deleting ${page.page_prefix}: ${page.page_name} (ID: ${page.page_id.substring(0,8)}...)`);
    const { error: deleteError } = await supabase
      .from('pages')
      .delete()
      .eq('page_id', page.page_id);
    
    if (deleteError) {
      console.error(`  ❌ Failed to delete ${page.page_prefix}: ${deleteError.message}`);
    } else {
      console.log(`  ✅ Deleted ${page.page_prefix}`);
    }
  }
  
  // Verify cleanup
  console.log('\n🔍 Verifying cleanup...');
  const { data: remainingPages, error: verifyError } = await supabase
    .from('pages')
    .select('*')
    .eq('is_active', true)
    .or('page_prefix.like.%00400%,page_prefix.like.%00425%,page_prefix.like.%00435%');
  
  if (!verifyError && remainingPages) {
    console.log(`✅ Verification complete: ${remainingPages.length} Contracts pages remaining`);
    
    console.log('\n📋 Final state:');
    const finalGrouped = {};
    remainingPages.forEach(page => {
      if (!finalGrouped[page.page_prefix]) {
        finalGrouped[page.page_prefix] = [];
      }
      finalGrouped[page.page_prefix].push(page);
    });
    
    Object.keys(finalGrouped).forEach(prefix => {
      console.log(`  ${prefix}: ${finalGrouped[prefix].length} entries`);
      finalGrouped[prefix].forEach(page => {
        console.log(`    └── ${page.page_name} (parent: ${page.parent_page_id ? page.parent_page_id.substring(0,8) + '...' : 'NULL'})`);
      });
    });
  }
  
  console.log('\n📋 Next steps:');
  console.log('1. Restart the development servers');
  console.log('2. Test the accordion to verify the Contracts section structure');
});
