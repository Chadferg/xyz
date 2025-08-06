import('./server/src/config/supabase.js').then(async (supabaseModule) => {
  const supabase = supabaseModule.default;
  
  console.log('=== CLEANING UP CONTRACTS ACCORDION STRUCTURE ===\n');
  
  // Get the main contracts section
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
  
  console.log(`Main section: ${mainContracts.page_prefix} - ${mainContracts.page_name}`);
  
  // Get all direct children of main contracts section
  const { data: directChildren, error: childrenError } = await supabase
    .from('pages')
    .select('*')
    .eq('parent_page_id', mainContracts.page_id)
    .eq('is_active', true)
    .order('page_prefix');
  
  if (childrenError) {
    console.error('Error fetching direct children:', childrenError);
    return;
  }
  
  console.log('\nDirect children of main contracts section:');
  directChildren.forEach(child => {
    console.log(`  - ${child.page_prefix} - ${child.page_name} (ID: ${child.page_id})`);
  });
  
  // According to the desired structure, only 00425 and 00435 should be direct children
  const validChildren = ['00425', '00435'];
  const invalidChildren = directChildren.filter(child => !validChildren.includes(child.page_prefix));
  
  if (invalidChildren.length > 0) {
    console.log('\nInvalid direct children found (will be deactivated):');
    invalidChildren.forEach(child => {
      console.log(`  - ${child.page_prefix} - ${child.page_name}`);
    });
    
    // Deactivate invalid children
    for (const child of invalidChildren) {
      const { error: deactivateError } = await supabase
        .from('pages')
        .update({ is_active: false })
        .eq('page_id', child.page_id);
      
      if (deactivateError) {
        console.error(`  ❌ Error deactivating ${child.page_prefix}:`, deactivateError);
      } else {
        console.log(`  ✅ Deactivated ${child.page_prefix} - ${child.page_name}`);
      }
    }
  }
  
  // Clean up duplicate standard links in sub-sections
  console.log('\n=== CLEANING UP DUPLICATE STANDARD LINKS ===\n');
  
  const contractsSubSections = directChildren.filter(child => validChildren.includes(child.page_prefix));
  
  for (const subSection of contractsSubSections) {
    console.log(`Checking ${subSection.page_prefix} - ${subSection.page_name}:`);
    
    // Get all children of this sub-section
    const { data: subChildren, error: subChildrenError } = await supabase
      .from('pages')
      .select('*')
      .eq('parent_page_id', subSection.page_id)
      .eq('is_active', true)
      .order('page_prefix');
    
    if (subChildrenError) {
      console.error(`  Error fetching children:`, subChildrenError);
      continue;
    }
    
    // Group by page_prefix to find duplicates
    const groupedChildren = {};
    subChildren.forEach(child => {
      if (!groupedChildren[child.page_prefix]) {
        groupedChildren[child.page_prefix] = [];
      }
      groupedChildren[child.page_prefix].push(child);
    });
    
    // Handle duplicates - keep the standard link version, remove others
    for (const [prefix, children] of Object.entries(groupedChildren)) {
      if (children.length > 1) {
        console.log(`  Found ${children.length} duplicates for ${prefix}:`);
        
        // Sort to prefer standard links
        children.sort((a, b) => {
          if (a.is_standard_link && !b.is_standard_link) return -1;
          if (!a.is_standard_link && b.is_standard_link) return 1;
          return 0;
        });
        
        // Keep the first one (preferably standard link), deactivate others
        const toKeep = children[0];
        const toRemove = children.slice(1);
        
        console.log(`    Keeping: ${toKeep.page_prefix} - ${toKeep.page_name} (${toKeep.is_standard_link ? 'standard' : 'regular'})`);
        
        for (const duplicate of toRemove) {
          const { error: removeError } = await supabase
            .from('pages')
            .update({ is_active: false })
            .eq('page_id', duplicate.page_id);
          
          if (removeError) {
            console.error(`    ❌ Error removing duplicate:`, removeError);
          } else {
            console.log(`    ✅ Removed duplicate: ${duplicate.page_prefix} - ${duplicate.page_name}`);
          }
        }
      }
    }
  }
  
  console.log('\n=== FINAL VERIFICATION ===\n');
  
  // Final verification of the clean structure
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
  
  console.log('\n✅ Contracts accordion structure cleanup completed!');
});
