/**
 * Fix Directors Hierarchy
 * 
 * Restore correct parent-child relationships for Directors pages
 */

console.log('🔧 Fixing Directors hierarchy...');

import('./server/src/config/supabase.js').then(async (supabaseModule) => {
  const supabase = supabaseModule.default;
  
  // Get the main Directors page ID
  const { data: directorsPage, error: directorsError } = await supabase
    .from('pages')
    .select('page_id')
    .eq('page_prefix', '00876')
    .is('parent_page_id', null);
  
  if (directorsError || !directorsPage || directorsPage.length === 0) {
    console.error('❌ Could not find main Directors page:', directorsError);
    return;
  }
  
  const directorsPageId = directorsPage[0].page_id;
  console.log(`✅ Found main Directors page ID: ${directorsPageId}`);
  
  // Get all Director role pages that should have the main Directors as parent
  console.log('🔍 Finding Director role pages...');
  const { data: directorRolePages, error: rolesError } = await supabase
    .from('pages')
    .select('*')
    .or('page_prefix.like.%00880%,page_prefix.like.%00882%,page_prefix.like.%00883%,page_prefix.like.%00884%,page_prefix.like.%00885%,page_prefix.like.%00886%,page_prefix.like.%00888%,page_prefix.like.%00889%')
    .is('parent_page_id', null);
  
  if (rolesError) {
    console.error('❌ Error fetching Director role pages:', rolesError);
    return;
  }
  
  console.log(`✅ Found ${directorRolePages.length} Director role pages`);
  
  // Update each Director role page to have the main Directors page as parent
  console.log('\n✏️  Updating Director role pages to set correct parent...');
  let updatedCount = 0;
  
  for (const page of directorRolePages) {
    console.log(`  Updating ${page.page_prefix}: ${page.page_name}...`);
    
    const { error: updateError } = await supabase
      .from('pages')
      .update({ parent_page_id: directorsPageId })
      .eq('page_id', page.page_id);
    
    if (updateError) {
      console.error(`❌ Error updating ${page.page_prefix}:`, updateError);
    } else {
      console.log(`  ✅ Updated ${page.page_prefix} - set parent to main Directors page`);
      updatedCount++;
    }
  }
  
  console.log(`\n✅ Updated ${updatedCount} Director role pages`);
  
  // Verify the fix
  console.log('\n🔍 Verifying fix...');
  const { data: verifiedPages, error: verifyError } = await supabase
    .from('pages')
    .select('*')
    .or('page_prefix.like.%00876%,page_prefix.like.%0088%')
    .order('page_prefix');
  
  if (verifyError) {
    console.error('❌ Error verifying fix:', verifyError);
    return;
  }
  
  console.log('\n📋 Final hierarchy structure:');
  verifiedPages.forEach(page => {
    if (page.page_prefix === '00876') {
      console.log(`  🏢 ${page.page_prefix}: ${page.page_name} (ID: ${page.page_id.substring(0,8)}..., parent: ${page.parent_page_id || 'NULL'})`);
    } else {
      const isChild = page.parent_page_id === directorsPageId;
      console.log(`  ${isChild ? '  👤' : '  ❌'} ${page.page_prefix}: ${page.page_name} (ID: ${page.page_id.substring(0,8)}..., parent: ${page.parent_page_id ? page.parent_page_id.substring(0,8) + '...' : 'NULL'})`);
    }
  });
  
  // Count how many have correct parent
  const correctChildren = verifiedPages.filter(page => 
    page.page_prefix !== '00876' && page.parent_page_id === directorsPageId
  ).length;
  
  console.log(`\n📊 Summary:`);
  console.log(`  - Main Directors page: 1`);
  console.log(`  - Director role pages with correct parent: ${correctChildren}`);
  console.log(`  - Total Director role pages: ${verifiedPages.length - 1}`);
  
  if (correctChildren === verifiedPages.length - 1) {
    console.log('🎉 All Director role pages have correct parent relationships!');
  } else {
    console.log('⚠️  Some Director role pages still need fixing');
  }
  
  console.log('\n📋 Next steps:');
  console.log('1. Restart the development servers');
  console.log('2. Test the accordion to verify the Directors section structure');
});
