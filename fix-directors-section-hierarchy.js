import supabase from './server/src/config/supabase.js';

async function fixDirectorsSectionHierarchy() {
  console.log('🔧 Fixing Directors Section Hierarchy...');
  
  try {
    // 1. Get all virtual Director sections that should be children
    console.log('\n1. Getting virtual Director sections...');
    const { data: virtualSections, error: virtualError } = await supabase
      .from('accordion_sections')
      .select('section_key, title, hierarchy_level, is_virtual')
      .eq('is_virtual', true)
      .ilike('title', '%Director%');
    
    if (virtualError) {
      console.error('Error fetching virtual sections:', virtualError);
      return;
    }
    
    console.log(`✅ Found ${virtualSections.length} virtual Director sections to link`);
    
    // 2. Create the hierarchy relationships
    console.log('\n2. Creating section hierarchy relationships...');
    
    const hierarchyInserts = virtualSections.map(section => ({
      parent_section_key: 'accordion-button-00876',
      child_section_key: section.section_key,
      is_virtual: true
    }));
    
    console.log(`Inserting ${hierarchyInserts.length} hierarchy relationships...`);
    
    const { data: insertResult, error: insertError } = await supabase
      .from('section_hierarchy')
      .insert(hierarchyInserts)
      .select();
    
    if (insertError) {
      console.error('❌ Error inserting hierarchy relationships:', insertError);
      return;
    }
    
    console.log(`✅ Successfully inserted ${insertResult.length} hierarchy relationships`);
    
    // 3. Verify the fix
    console.log('\n3. Verifying the fix...');
    const { data: verifyData, error: verifyError } = await supabase
      .from('section_hierarchy')
      .select('*')
      .eq('parent_section_key', 'accordion-button-00876');
    
    if (verifyError) {
      console.error('Error verifying fix:', verifyError);
    } else {
      console.log(`✅ Verification: Found ${verifyData.length} hierarchy relationships for Directors:`);
      verifyData.forEach(rel => {
        console.log(`   - ${rel.parent_section_key} -> ${rel.child_section_key}`);
      });
    }
    
    // 4. Test what the API will now return
    console.log('\n4. Testing API transformation after fix...');
    
    // Get the main Directors section
    const { data: mainSection, error: mainError } = await supabase
      .from('accordion_sections')
      .select('*')
      .eq('section_key', 'accordion-button-00876')
      .single();
    
    if (mainError) {
      console.error('Error fetching main section:', mainError);
      return;
    }
    
    // Get all sections for transformation
    const { data: allSections, error: sectionsError } = await supabase
      .from('accordion_sections')
      .select('*')
      .eq('hierarchy_level', 0)
      .eq('is_active', true);
    
    if (sectionsError) {
      console.error('Error fetching sections:', sectionsError);
      return;
    }
    
    // Find Directors section in the list
    const directorsSection = allSections.find(s => s.section_key === 'accordion-button-00876');
    
    if (directorsSection) {
      // Get hierarchy relationships
      const { data: hierarchyData, error: hierarchyError } = await supabase
        .from('section_hierarchy')
        .select('*');
      
      const hierarchyMap = new Map();
      if (!hierarchyError && hierarchyData) {
        hierarchyData.forEach(rel => {
          if (!hierarchyMap.has(rel.parent_section_key)) {
            hierarchyMap.set(rel.parent_section_key, []);
          }
          hierarchyMap.get(rel.parent_section_key).push(rel);
        });
      }
      
      const childSections = hierarchyMap.get('accordion-button-00876') || [];
      console.log(`✅ API will now find ${childSections.length} child sections for Directors`);
      
      // Get pages for each child section
      const { data: pages, error: pagesError } = await supabase
        .from('pages')
        .select('*')
        .eq('is_active', true);
      
      if (!pagesError && pages) {
        let totalSubsections = 0;
        
        for (const childRel of childSections) {
          const childSection = allSections.find(s => s.section_key === childRel.child_section_key);
          if (childSection && childSection.is_virtual) {
            const childPrefix = childSection.section_key?.replace('accordion-button-', '');
            const childPages = pages.filter(page => page.page_prefix === childPrefix);
            
            if (childPages.length > 0) {
              totalSubsections++;
              console.log(`   - ${childSection.title}: ${childPages.length} pages`);
            }
          }
        }
        
        console.log(`\n🎯 API will now return:`);
        console.log(`   - Main Directors section with ${totalSubsections} subsections`);
        console.log(`   - Each subsection will have its own Director pages`);
      }
    }
    
    console.log('\n🎉 Directors Section Hierarchy Fix Complete!');
    console.log('\n✅ The mismatch between verification script and API output should now be resolved');
    console.log('✅ The API will now properly create individual Director subsections');
    console.log('✅ Run the verification script again to confirm the fix');
    
  } catch (error) {
    console.error('❌ Error fixing Directors section hierarchy:', error);
  }
}

fixDirectorsSectionHierarchy();
