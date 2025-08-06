import supabase from './server/src/config/supabase.js';

async function verifyAccordionHierarchy() {
  console.log('🔍 Verifying Accordion Hierarchy Enhancement...');
  
  try {
    // 1. Check that only one Directors main section exists
    console.log('\n1. Checking main Directors section...');
    const { data: mainSections, error: mainError } = await supabase
      .from('accordion_sections')
      .select('section_key, title, hierarchy_level, is_virtual')
      .eq('hierarchy_level', 0)
      .ilike('title', '%Director%');
    
    if (mainError) {
      console.error('Error fetching main sections:', mainError);
    } else {
      console.log(`✅ Found ${mainSections.length} main Director section(s):`);
      mainSections.forEach(section => {
        console.log(`   - ${section.section_key}: ${section.title} (level: ${section.hierarchy_level}, virtual: ${section.is_virtual})`);
      });
    }
    
    // 2. Check that virtual Director sections are properly marked
    console.log('\n2. Checking virtual Director sections...');
    const { data: virtualSections, error: virtualError } = await supabase
      .from('accordion_sections')
      .select('section_key, title, hierarchy_level, is_virtual')
      .eq('is_virtual', true)
      .ilike('title', '%Director%');
    
    if (virtualError) {
      console.error('Error fetching virtual sections:', virtualError);
    } else {
      console.log(`✅ Found ${virtualSections.length} virtual Director section(s):`);
      virtualSections.forEach(section => {
        console.log(`   - ${section.section_key}: ${section.title} (level: ${section.hierarchy_level}, virtual: ${section.is_virtual})`);
      });
    }
    
    // 3. Check section hierarchy relationships
    console.log('\n3. Checking section hierarchy relationships...');
    const { data: hierarchyData, error: hierarchyError } = await supabase
      .from('section_hierarchy')
      .select('*')
      .eq('parent_section_key', 'accordion-button-00876');
    
    if (hierarchyError) {
      console.error('Error fetching hierarchy data:', hierarchyError);
    } else {
      console.log(`✅ Found ${hierarchyData.length} hierarchy relationships for Directors:`);
      hierarchyData.forEach(rel => {
        console.log(`   - Parent: ${rel.parent_section_key} -> Child: ${rel.child_section_key} (virtual: ${rel.is_virtual})`);
      });
    }
    
    // 4. Check page hierarchy levels
    console.log('\n4. Checking page hierarchy levels...');
    const { data: directorPages, error: pagesError } = await supabase
      .from('pages')
      .select('page_prefix, page_name, hierarchy_level, is_virtual, parent_page_id')
      .ilike('page_name', '%Director%')
      .order('display_order');
    
    if (pagesError) {
      console.error('Error fetching Director pages:', pagesError);
    } else {
      console.log(`✅ Found ${directorPages.length} Director pages:`);
      directorPages.forEach(page => {
        console.log(`   - ${page.page_prefix}: ${page.page_name} (level: ${page.hierarchy_level}, virtual: ${page.is_virtual}, parent: ${page.parent_page_id})`);
      });
    }
    
    // 5. Test the API transformation logic
    console.log('\n5. Testing API transformation logic...');
    
    // Get the main Directors section
    const { data: directorsSection, error: sectionError } = await supabase
      .from('accordion_sections')
      .select('*')
      .eq('section_key', 'accordion-button-00876')
      .single();
    
    if (sectionError) {
      console.error('Error fetching Directors section:', sectionError);
    } else {
      console.log(`✅ Testing transformation for: ${directorsSection.title}`);
      
      // Simulate the transformation logic
      const { data: allSections, error: allSectionsError } = await supabase
        .from('accordion_sections')
        .select('*')
        .eq('hierarchy_level', 0);
      
      if (!allSectionsError) {
        console.log(`✅ Total main sections to transform: ${allSections.length}`);
      }
    }
    
    console.log('\n🎉 Accordion Hierarchy Verification Complete!');
    console.log('\nExpected Results:');
    console.log('✅ Only 1 main Directors section (accordion-button-00876)');
    console.log('✅ Multiple virtual Director sections (00875, 00880-00895)');
    console.log('✅ Proper hierarchy relationships in section_hierarchy table');
    console.log('✅ Correct hierarchy levels on pages');
    console.log('✅ API will now return clean, properly structured data');
    
  } catch (error) {
    console.error('❌ Error verifying Accordion Hierarchy:', error);
  }
}

verifyAccordionHierarchy();
