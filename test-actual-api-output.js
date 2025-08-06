import supabase from './server/src/config/supabase.js';

async function testActualAPIOutput() {
  console.log('🔍 Testing Actual API Output vs Verification Script...');
  
  try {
    // 1. Get the main Directors section (what verification script finds)
    console.log('\n1. What verification script sees:');
    const { data: mainSection, error: mainError } = await supabase
      .from('accordion_sections')
      .select('*')
      .eq('section_key', 'accordion-button-00876')
      .single();
    
    if (mainError) {
      console.error('Error fetching main section:', mainError);
    } else {
      console.log(`✅ Main section: ${mainSection.title} (level: ${mainSection.hierarchy_level}, active: ${mainSection.is_active})`);
    }
    
    // 2. Check section_hierarchy table for Directors relationships
    console.log('\n2. Section hierarchy relationships:');
    const { data: hierarchyData, error: hierarchyError } = await supabase
      .from('section_hierarchy')
      .select('*')
      .eq('parent_section_key', 'accordion-button-00876');
    
    if (hierarchyError) {
      console.error('Error fetching hierarchy:', hierarchyError);
    } else {
      console.log(`Found ${hierarchyData.length} hierarchy relationships for Directors`);
      hierarchyData.forEach(rel => {
        console.log(`   - Parent: ${rel.parent_section_key} -> Child: ${rel.child_section_key}`);
      });
    }
    
    // 3. Get pages that belong to Directors section (what API uses)
    console.log('\n3. What API transformation uses:');
    const { data: pages, error: pagesError } = await supabase
      .from('pages')
      .select('*')
      .eq('is_active', true);
    
    if (pagesError) {
      console.error('Error fetching pages:', pagesError);
    } else {
      // Filter pages for Directors section (prefix 00876)
      const directorPages = pages.filter(page => page.page_prefix === '00876');
      console.log(`✅ Found ${directorPages.length} pages with prefix 00876:`);
      directorPages.forEach(page => {
        console.log(`   - ${page.page_prefix}: ${page.page_name} (parent: ${page.parent_page_id})`);
      });
      
      // Check for orphaned Director pages (different prefixes)
      const otherDirectorPages = pages.filter(page => 
        page.page_name && page.page_name.toLowerCase().includes('director') && 
        page.page_prefix !== '00876'
      );
      console.log(`\n📋 Found ${otherDirectorPages.length} other Director pages with different prefixes:`);
      otherDirectorPages.forEach(page => {
        console.log(`   - ${page.page_prefix}: ${page.page_name} (parent: ${page.parent_page_id})`);
      });
    }
    
    // 4. Simulate the actual API transformation
    console.log('\n4. Simulating API transformation logic:');
    
    if (mainSection && pages) {
      const sectionPrefix = mainSection.section_key?.replace('accordion-button-', '');
      console.log(`Processing section prefix: ${sectionPrefix}`);
      
      // Get pages for this main section
      const mainSectionPages = pages.filter(page => 
        page.page_prefix === sectionPrefix && !page.parent_page_id
      );
      console.log(`Main section pages: ${mainSectionPages.length}`);
      
      // Get ALL pages that belong to this section hierarchy
      const allSectionPages = [...mainSectionPages];
      
      // For each main section page, get all its descendants recursively
      const getDescendants = (parentId) => {
        const children = pages.filter(page => page.parent_page_id === parentId);
        children.forEach(child => {
          allSectionPages.push(child);
          getDescendants(child.page_id);
        });
      };
      
      mainSectionPages.forEach(mainPage => {
        getDescendants(mainPage.page_id);
      });
      
      console.log(`Total pages in section hierarchy: ${allSectionPages.length}`);
      
      // Separate main pages from child pages
      const mainPages = allSectionPages.filter(page => !page.parent_page_id);
      const childPages = allSectionPages.filter(page => page.parent_page_id);
      
      console.log(`Main pages: ${mainPages.length}, Child pages: ${childPages.length}`);
      
      // Check for orphaned children
      const orphanedChildren = [];
      childPages.forEach(child => {
        const parentId = child.parent_page_id;
        const parentPage = allSectionPages.find(p => p.page_id === parentId);
        
        if (!parentPage || parentPage.is_active === false) {
          orphanedChildren.push(child);
        }
      });
      
      console.log(`Orphaned children: ${orphanedChildren.length}`);
      orphanedChildren.forEach(child => {
        console.log(`   - ${child.page_prefix}: ${child.page_name}`);
      });
      
      // Final result
      const directLinks = mainPages.length;
      const subsections = Math.max(0, childPages.length - orphanedChildren.length) + orphanedChildren.length;
      
      console.log(`\n🎯 API would return:`);
      console.log(`   - Direct links: ${directLinks}`);
      console.log(`   - Subsections: ${subsections}`);
      console.log(`   - Total items: ${directLinks + subsections}`);
    }
    
  } catch (error) {
    console.error('❌ Error testing API output:', error);
  }
}

testActualAPIOutput();
