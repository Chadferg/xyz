import('./server/src/config/supabase.js').then(async (supabaseModule) => {
  const supabase = supabaseModule.default;
  
  console.log('=== CHECKING COMPLETE CONTRACTS ACCORDION STRUCTURE ===\n');
  
  // Get all contracts-related pages
  const { data: contractsPages, error } = await supabase
    .from('pages')
    .select('*')
    .eq('is_active', true)
    .or('page_prefix.like.%00400%,page_prefix.like.%00425%,page_prefix.like.%00435%')
    .order('page_prefix');
  
  if (error) {
    console.error('Error fetching contracts pages:', error);
    return;
  }
  
  // Get standard links that should be associated with contracts sections
  const { data: standardLinks, error: linksError } = await supabase
    .from('pages')
    .select('*')
    .eq('is_active', true)
    .in('page_prefix', ['00200', '03010'])
    .order('page_prefix');
  
  if (linksError) {
    console.error('Error fetching standard links:', linksError);
    return;
  }
  
  console.log('CURRENT CONTRACTS PAGES:');
  contractsPages.forEach(page => {
    console.log(`  ${page.page_prefix}: ${page.page_name}`);
    console.log(`    ID: ${page.page_id}`);
    console.log(`    Parent: ${page.parent_page_id || 'NULL'}`);
    console.log(`    Path: ${page.page_path || 'N/A'}`);
    console.log('');
  });
  
  console.log('STANDARD LINKS AVAILABLE:');
  standardLinks.forEach(link => {
    console.log(`  ${link.page_prefix}: ${link.page_name}`);
    console.log(`    ID: ${link.page_id}`);
    console.log(`    Path: ${link.page_path || 'N/A'}`);
    console.log('');
  });
  
  // Check if we need to create associations for standard links with contracts sections
  console.log('EXPECTED STRUCTURE ANALYSIS:');
  console.log('00400 - Contracts (main button) should have:');
  console.log('  ├── 00425 - Contracts Pre-award (sub-button)');
  console.log('  │   ├── 00425 - Contracts Pre-award (link)');
  console.log('  │   ├── 00200 - All Documents (link)');
  console.log('  │   └── 03010 - Email Management (link)');
  console.log('  └── 00435 - Contracts Post-award (sub-button)');
  console.log('      ├── 00435 - Contracts Post-award (link)');
  console.log('      ├── 00200 - All Documents (link)');
  console.log('      └── 03010 - Email Management (link)');
  console.log('');
  
  // Check for missing associations
  const contractsSections = ['00425', '00435'];
  const standardLinkPrefixes = ['00200', '03010'];
  
  console.log('CHECKING FOR MISSING STANDARD LINK ASSOCIATIONS:');
  
  for (const sectionPrefix of contractsSections) {
    const section = contractsPages.find(p => p.page_prefix === sectionPrefix);
    if (!section) {
      console.log(`❌ Missing section: ${sectionPrefix}`);
      continue;
    }
    
    console.log(`\nSection ${sectionPrefix} (${section.page_name}):`);
    
    for (const linkPrefix of standardLinkPrefixes) {
      // Check if there's a specific instance of this standard link for this section
      const specificLink = contractsPages.find(p => 
        p.page_prefix === linkPrefix && 
        p.parent_page_id === section.page_id
      );
      
      if (specificLink) {
        console.log(`  ✅ ${linkPrefix} - ${specificLink.page_name} (associated)`);
      } else {
        console.log(`  ❌ ${linkPrefix} - Missing association with ${sectionPrefix}`);
      }
    }
  }
});
