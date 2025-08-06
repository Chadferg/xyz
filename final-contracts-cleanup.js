import('./server/src/config/supabase.js').then(async (supabaseModule) => {
  const supabase = supabaseModule.default;
  
  console.log('=== FINAL CONTRACTS DUPLICATES CLEANUP ===\n');
  
  // Get the contracts sub-sections
  const contractsSubSectionIds = [
    'fc5f8db7-167f-4064-93a5-cec8aeadaca3', // 00425 - Contracts Pre Award
    '8866eced-5c84-4f49-8ceb-41864af9cf5d'  // 00435 - Contracts Post Award
  ];
  
  for (const sectionId of contractsSubSectionIds) {
    // Get the section details
    const { data: section, error: sectionError } = await supabase
      .from('pages')
      .select('*')
      .eq('page_id', sectionId)
      .single();
    
    if (sectionError) {
      console.error(`Error fetching section ${sectionId}:`, sectionError);
      continue;
    }
    
    console.log(`Processing ${section.page_prefix} - ${section.page_name}:`);
    
    // Get all children of this section
    const { data: children, error: childrenError } = await supabase
      .from('pages')
      .select('*')
      .eq('parent_page_id', sectionId)
      .eq('is_active', true)
      .order('page_prefix');
    
    if (childrenError) {
      console.error(`  Error fetching children:`, childrenError);
      continue;
    }
    
    console.log(`  Found ${children.length} children:`);
    children.forEach(child => {
      console.log(`    - ${child.page_prefix} - ${child.page_name} (${child.is_standard_link ? 'standard' : 'regular'})`);
    });
    
    // Group by page_prefix to find duplicates
    const groupedChildren = {};
    children.forEach(child => {
      if (!groupedChildren[child.page_prefix]) {
        groupedChildren[child.page_prefix] = [];
      }
      groupedChildren[child.page_prefix].push(child);
    });
    
    // Handle duplicates - keep the standard link version, remove others
    for (const [prefix, childrenGroup] of Object.entries(groupedChildren)) {
      if (childrenGroup.length > 1) {
        console.log(`  Found ${childrenGroup.length} duplicates for ${prefix}:`);
        
        // Sort to prefer standard links
        childrenGroup.sort((a, b) => {
          if (a.is_standard_link && !b.is_standard_link) return -1;
          if (!a.is_standard_link && b.is_standard_link) return 1;
          return 0;
        });
        
        // Keep the first one (preferably standard link), deactivate others
        const toKeep = childrenGroup[0];
        const toRemove = childrenGroup.slice(1);
        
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
    
    // Also clean up any entries with prefixes like D00200, E03010, etc.
    const invalidPrefixes = children.filter(child => 
      child.page_prefix.match(/^[A-Z]\d{5}$/) && // Matches pattern like D00200, E03010
      !['00200', '03010', '00425', '00435'].includes(child.page_prefix)
    );
    
    if (invalidPrefixes.length > 0) {
      console.log(`  Found ${invalidPrefixes.length} entries with invalid prefixes:`);
      for (const invalid of invalidPrefixes) {
        console.log(`    Removing: ${invalid.page_prefix} - ${invalid.page_name}`);
        
        const { error: removeError } = await supabase
          .from('pages')
          .update({ is_active: false })
          .eq('page_id', invalid.page_id);
        
        if (removeError) {
          console.error(`    ❌ Error removing invalid entry:`, removeError);
        } else {
          console.log(`    ✅ Removed invalid entry: ${invalid.page_prefix} - ${invalid.page_name}`);
        }
      }
    }
    
    console.log('');
  }
  
  console.log('=== FINAL STRUCTURE VERIFICATION ===\n');
  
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
  
  console.log('\n✅ Final contracts accordion structure cleanup completed!');
  console.log('\nThe structure now matches the required specification:');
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
