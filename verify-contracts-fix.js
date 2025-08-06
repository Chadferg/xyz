import('./server/src/config/supabase.js').then(async (supabaseModule) => {
  const supabase = supabaseModule.default;
  
  console.log('=== VERIFYING CONTRACTS ACCORDION FIX ===\n');
  
  // Get the specific contracts sections
  const contractsSectionIds = [
    'fc5f8db7-167f-4064-93a5-cec8aeadaca3', // 00425 - Contracts Pre Award
    '8866eced-5c84-4f49-8ceb-41864af9cf5d'  // 00435 - Contracts Post Award
  ];
  
  console.log('Checking for standard links associated with contracts sections...\n');
  
  for (const sectionId of contractsSectionIds) {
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
    
    console.log(`Section: ${section.page_prefix} - ${section.page_name}`);
    
    // Get all children of this section
    const { data: children, error: childrenError } = await supabase
      .from('pages')
      .select('*')
      .eq('parent_page_id', sectionId)
      .eq('is_active', true)
      .order('page_prefix');
    
    if (childrenError) {
      console.error(`Error fetching children for ${sectionId}:`, childrenError);
      continue;
    }
    
    if (children && children.length > 0) {
      console.log('  Associated links:');
      children.forEach(child => {
        console.log(`    ├── ${child.page_prefix} - ${child.page_name} (${child.is_standard_link ? 'standard link' : 'regular page'})`);
      });
    } else {
      console.log('  ❌ No associated links found');
    }
    console.log('');
  }
  
  // Show the complete hierarchy
  console.log('=== COMPLETE CONTRACTS HIERARCHY ===\n');
  
  // Get main contracts section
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
  
  console.log(`${mainContracts.page_prefix} - ${mainContracts.page_name} (main button)`);
  
  // Get sub-sections
  const { data: subSections, error: subError } = await supabase
    .from('pages')
    .select('*')
    .eq('parent_page_id', mainContracts.page_id)
    .eq('is_active', true)
    .order('page_prefix');
  
  if (subError) {
    console.error('Error fetching sub-sections:', subError);
    return;
  }
  
  for (let i = 0; i < subSections.length; i++) {
    const subSection = subSections[i];
    const isLast = i === subSections.length - 1;
    
    console.log(`  ${isLast ? '└──' : '├──'} ${subSection.page_prefix} - ${subSection.page_name} (sub-button)`);
    
    // Get children of this sub-section
    const { data: subChildren, error: subChildrenError } = await supabase
      .from('pages')
      .select('*')
      .eq('parent_page_id', subSection.page_id)
      .eq('is_active', true)
      .order('page_prefix');
    
    if (!subChildrenError && subChildren && subChildren.length > 0) {
      subChildren.forEach((child, childIndex) => {
        const isLastChild = childIndex === subChildren.length - 1;
        const prefix = isLast ? '      ' : '  │   ';
        console.log(`${prefix}${isLastChild ? '└──' : '├──'} ${child.page_prefix} - ${child.page_name} (link)`);
      });
    }
  }
  
  console.log('\n✅ Contracts accordion structure verification completed!');
});
