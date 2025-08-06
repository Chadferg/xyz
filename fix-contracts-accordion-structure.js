import('./server/src/config/supabase.js').then(async (supabaseModule) => {
  const supabase = supabaseModule.default;
  
  console.log('=== FIXING CONTRACTS ACCORDION STRUCTURE ===\n');
  
  // Get the contracts sections that need standard links
  const { data: contractsSections, error } = await supabase
    .from('pages')
    .select('*')
    .eq('is_active', true)
    .in('page_prefix', ['00425', '00435'])
    .order('page_prefix');
  
  if (error) {
    console.error('Error fetching contracts sections:', error);
    return;
  }
  
  console.log('Found contracts sections:');
  contractsSections.forEach(section => {
    console.log(`  ${section.page_prefix}: ${section.page_name} (ID: ${section.page_id})`);
  });
  console.log('');
  
  // Standard links to add to each section
  const standardLinks = [
    {
      prefix: '00200',
      name: 'All Documents',
      path: '/00200-all-documents'
    },
    {
      prefix: '03010', 
      name: 'Email Management',
      path: '/03010-email-management'
    }
  ];
  
  console.log('Creating standard link associations for each contracts section...\n');
  
  for (const section of contractsSections) {
    console.log(`Processing section ${section.page_prefix} (${section.page_name}):`);
    
    for (const link of standardLinks) {
      // Check if this association already exists
      const { data: existingLink, error: checkError } = await supabase
        .from('pages')
        .select('*')
        .eq('page_prefix', link.prefix)
        .eq('parent_page_id', section.page_id)
        .eq('is_active', true)
        .single();
      
      if (checkError && checkError.code !== 'PGRST116') {
        console.error(`  Error checking for existing ${link.prefix} link:`, checkError);
        continue;
      }
      
      if (existingLink) {
        console.log(`  ✅ ${link.prefix} - ${link.name} already exists`);
        continue;
      }
      
      // Create the new standard link association
      const { data: newLink, error: insertError } = await supabase
        .from('pages')
        .insert({
          page_prefix: link.prefix,
          page_name: link.name,
          page_slug: link.name.toLowerCase().replace(/\s+/g, '-'),
          parent_page_id: section.page_id,
          is_active: true,
          display_order: parseInt(link.prefix),
          organization_id: section.organization_id,
          sector_id: section.sector_id,
          organisation_name: section.organisation_name,
          sector_name: section.sector_name,
          is_standard_link: true,
          hierarchy_level: (section.hierarchy_level || 0) + 1,
          is_virtual: false
        })
        .select()
        .single();
      
      if (insertError) {
        console.error(`  ❌ Error creating ${link.prefix} link:`, insertError);
      } else {
        console.log(`  ✅ Created ${link.prefix} - ${link.name} (ID: ${newLink.page_id})`);
      }
    }
    console.log('');
  }
  
  console.log('=== VERIFICATION ===\n');
  
  // Verify the complete structure
  const { data: allContractsPages, error: verifyError } = await supabase
    .from('pages')
    .select('*')
    .eq('is_active', true)
    .or('page_prefix.like.%00400%,page_prefix.like.%00425%,page_prefix.like.%00435%,parent_page_id.in.(fc5f8db7-167f-4064-93a5-cec8aeadaca3,8866eced-5c84-4f49-8ceb-41864af9cf5d)')
    .order('page_prefix');
  
  if (verifyError) {
    console.error('Error during verification:', verifyError);
    return;
  }
  
  console.log('Complete contracts structure after fix:');
  
  // Group by parent for display
  const mainContracts = allContractsPages.find(p => p.page_prefix === '00400');
  const preAward = allContractsPages.find(p => p.page_prefix === '00425');
  const postAward = allContractsPages.find(p => p.page_prefix === '00435');
  
  console.log(`00400 - ${mainContracts?.page_name || 'Contracts'} (main button)`);
  
  if (preAward) {
    console.log(`  ├── 00425 - ${preAward.page_name} (sub-button)`);
    const preAwardChildren = allContractsPages.filter(p => p.parent_page_id === preAward.page_id);
    preAwardChildren.forEach((child, index) => {
      const isLast = index === preAwardChildren.length - 1;
      console.log(`  │   ${isLast ? '└──' : '├──'} ${child.page_prefix} - ${child.page_name} (link)`);
    });
  }
  
  if (postAward) {
    console.log(`  └── 00435 - ${postAward.page_name} (sub-button)`);
    const postAwardChildren = allContractsPages.filter(p => p.parent_page_id === postAward.page_id);
    postAwardChildren.forEach((child, index) => {
      const isLast = index === postAwardChildren.length - 1;
      console.log(`      ${isLast ? '└──' : '├──'} ${child.page_prefix} - ${child.page_name} (link)`);
    });
  }
  
  console.log('\n✅ Contracts accordion structure fix completed!');
});
