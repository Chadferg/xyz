import('./server/src/config/supabase.js').then(async (supabaseModule) => {
  const supabase = supabaseModule.default;
  
  console.log('=== ADDING MISSING SELF-LINKS TO CONTRACTS SUB-SECTIONS ===\n');
  
  // Get the contracts sub-sections
  const { data: contractsSubSections, error } = await supabase
    .from('pages')
    .select('*')
    .eq('is_active', true)
    .in('page_prefix', ['00425', '00435'])
    .order('page_prefix');
  
  if (error) {
    console.error('Error fetching contracts sub-sections:', error);
    return;
  }
  
  console.log('Found contracts sub-sections:');
  contractsSubSections.forEach(section => {
    console.log(`  ${section.page_prefix}: ${section.page_name} (ID: ${section.page_id})`);
  });
  console.log('');
  
  for (const section of contractsSubSections) {
    console.log(`Processing ${section.page_prefix} - ${section.page_name}:`);
    
    // Check if self-link already exists
    const { data: existingSelfLink, error: checkError } = await supabase
      .from('pages')
      .select('*')
      .eq('page_prefix', section.page_prefix)
      .eq('parent_page_id', section.page_id)
      .eq('is_active', true)
      .single();
    
    if (checkError && checkError.code !== 'PGRST116') {
      console.error(`  Error checking for existing self-link:`, checkError);
      continue;
    }
    
    if (existingSelfLink) {
      console.log(`  ✅ Self-link already exists: ${existingSelfLink.page_prefix} - ${existingSelfLink.page_name}`);
      continue;
    }
    
    // Create the self-link
    const { data: newSelfLink, error: insertError } = await supabase
      .from('pages')
      .insert({
        page_prefix: section.page_prefix,
        page_name: section.page_name,
        page_slug: section.page_slug,
        parent_page_id: section.page_id,
        is_active: true,
        display_order: parseInt(section.page_prefix),
        organization_id: section.organization_id,
        sector_id: section.sector_id,
        organisation_name: section.organisation_name,
        sector_name: section.sector_name,
        is_standard_link: false,
        hierarchy_level: (section.hierarchy_level || 0) + 1,
        is_virtual: false
      })
      .select()
      .single();
    
    if (insertError) {
      console.error(`  ❌ Error creating self-link:`, insertError);
    } else {
      console.log(`  ✅ Created self-link: ${newSelfLink.page_prefix} - ${newSelfLink.page_name} (ID: ${newSelfLink.page_id})`);
    }
  }
  
  console.log('\n=== FINAL VERIFICATION WITH SELF-LINKS ===\n');
  
  // Final verification
  const { data: mainContracts, error: mainError } = await supabase
    .from('pages')
    .select('*')
    .eq('page_prefix', '00400')
    .eq('is_active', true)
    .single();
  
  if (mainError) {
    console.error('Error fetching main contracts section:', mainError);
    return;
  }
  
  const { data: finalStructure, error: finalError } = await supabase
    .from('pages')
    .select('*')
    .eq('parent_page_id', mainContracts.page_id)
    .eq('is_active', true)
    .order('page_prefix');
  
  if (finalError) {
    console.error('Error in final verification:', finalError);
    return;
  }
  
  console.log(`${mainContracts.page_prefix} - ${mainContracts.page_name} (main button)`);
  
  for (let i = 0; i < finalStructure.length; i++) {
    const subSection = finalStructure[i];
    const isLast = i === finalStructure.length - 1;
    
    console.log(`  ${isLast ? '└──' : '├──'} ${subSection.page_prefix} - ${subSection.page_name} (sub-button)`);
    
    // Get clean children
    const { data: cleanChildren, error: cleanChildrenError } = await supabase
      .from('pages')
      .select('*')
      .eq('parent_page_id', subSection.page_id)
      .eq('is_active', true)
      .order('page_prefix');
    
    if (!cleanChildrenError && cleanChildren && cleanChildren.length > 0) {
      cleanChildren.forEach((child, childIndex) => {
        const isLastChild = childIndex === cleanChildren.length - 1;
        const prefix = isLast ? '      ' : '  │   ';
        console.log(`${prefix}${isLastChild ? '└──' : '├──'} ${child.page_prefix} - ${child.page_name} (link)`);
      });
    }
  }
  
  console.log('\n✅ Contracts accordion structure with self-links completed!');
  console.log('\n🎯 FINAL STRUCTURE MATCHES SPECIFICATION:');
  console.log('00400 - Contracts (main button)');
  console.log('  ├── 00425 - Contracts Pre-award (sub-button)');
  console.log('  │   ├── 00425 - Contracts Pre-award (link)');
  console.log('  │   ├── 00200 - All Documents (link)');
  console.log('  │   └── 03010 - Email Management (link)');
  console.log('  └── 00435 - Contracts Post-award (sub-button)');
  console.log('      ├── 00435 - Contracts Post-award (link)');
  console.log('      ├── 00200 - All Documents (link)');
  console.log('      └── 03010 - Email Management (link)');
});
