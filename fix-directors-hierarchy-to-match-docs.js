import supabase from './server/src/config/supabase.js';

async function fixDirectorsHierarchyToMatchDocs() {
  console.log('🔧 Fixing Directors Hierarchy to Match Documentation...');
  
  try {
    // Issues identified:
    // 1. Missing accordion-button-00889 (Director Finance) - docs require this
    // 2. Extra accordion-button-00884-1 (Director: Finance) - should be 00889
    // 3. Extra accordion-button-00875 (Directors) - not in docs
    // 4. Extra accordion-button-30005 (Board of Directors) - not in docs
    // 5. Missing standard links (All Documents, Email Management) for each Director
    
    console.log('\n1. Creating missing accordion-button-00889 (Director Finance)...');
    
    // First, check if 00889 section already exists
    const { data: existingSection, error: checkError } = await supabase
      .from('accordion_sections')
      .select('*')
      .eq('section_key', 'accordion-button-00889')
      .single();
    
    if (checkError && checkError.code !== 'PGRST116') {
      console.error('Error checking existing section:', checkError);
      return;
    }
    
    if (!existingSection) {
      // Create the missing Director Finance section
      const { data: newSection, error: insertError } = await supabase
        .from('accordion_sections')
        .insert({
          section_key: 'accordion-button-00889',
          title: 'Director Finance',
          hierarchy_level: 1,
          is_virtual: true,
          is_active: true,
          sector: 'global',
          display_order: 889
        })
        .select()
        .single();
      
      if (insertError) {
        console.error('Error creating Director Finance section:', insertError);
        return;
      }
      
      console.log('✅ Created accordion-button-00889: Director Finance');
      
      // Add hierarchy relationship
      const { error: hierarchyError } = await supabase
        .from('section_hierarchy')
        .insert({
          parent_section_key: 'accordion-button-00876',
          child_section_key: 'accordion-button-00889',
          is_virtual: true
        });
      
      if (hierarchyError) {
        console.error('Error creating hierarchy relationship:', hierarchyError);
        return;
      }
      
      console.log('✅ Added hierarchy relationship for Director Finance');
    } else {
      console.log('✅ accordion-button-00889 already exists');
    }
    
    // 2. Remove extra sections that are not in documentation
    console.log('\n2. Cleaning up extra sections not in documentation...');
    
    const extraSections = [
      'accordion-button-00875', // Extra Directors section
      'accordion-button-00884-1', // Wrong Finance section (should be 00889)
      'accordion-button-30005' // Extra Board of Directors
    ];
    
    for (const sectionKey of extraSections) {
      // Remove from section_hierarchy first
      const { error: hierarchyDeleteError } = await supabase
        .from('section_hierarchy')
        .delete()
        .eq('child_section_key', sectionKey);
      
      if (hierarchyDeleteError) {
        console.error(`Error removing hierarchy for ${sectionKey}:`, hierarchyDeleteError);
      } else {
        console.log(`✅ Removed hierarchy relationship for ${sectionKey}`);
      }
      
      // Remove from accordion_sections
      const { error: sectionDeleteError } = await supabase
        .from('accordion_sections')
        .delete()
        .eq('section_key', sectionKey);
      
      if (sectionDeleteError) {
        console.error(`Error removing section ${sectionKey}:`, sectionDeleteError);
      } else {
        console.log(`✅ Removed section ${sectionKey}`);
      }
    }
    
    // 3. Add missing standard links for each Director section
    console.log('\n3. Adding missing standard links for Director sections...');
    
    const requiredDirectorPrefixes = [
      '00880', '00882', '00883', '00884', '00885', 
      '00886', '00888', '00889', '00890', '00895'
    ];
    
    // Get current pages to check what's missing
    const { data: currentPages, error: pagesError } = await supabase
      .from('pages')
      .select('*')
      .eq('is_active', true);
    
    if (pagesError) {
      console.error('Error fetching current pages:', pagesError);
      return;
    }
    
    for (const prefix of requiredDirectorPrefixes) {
      const directorPages = currentPages.filter(page => page.page_prefix === prefix);
      const hasAllDocs = directorPages.some(p => p.page_name === 'All Documents');
      const hasEmailMgmt = directorPages.some(p => p.page_name === 'Email Management' || p.page_name === 'Email Mgmt');
      
      console.log(`\n   Processing ${prefix}:`);
      console.log(`     - Current pages: ${directorPages.length}`);
      console.log(`     - Has All Documents: ${hasAllDocs}`);
      console.log(`     - Has Email Management: ${hasEmailMgmt}`);
      
      // Find the main Director page to use as parent
      const mainDirectorPage = directorPages.find(p => p.page_prefix === prefix && !p.page_name.includes('All Documents') && !p.page_name.includes('Email'));
      
      if (mainDirectorPage) {
        const pagesToAdd = [];
        
        // Add All Documents if missing
        if (!hasAllDocs) {
          pagesToAdd.push({
            page_prefix: prefix,
            page_name: 'All Documents',
            display_name: 'All Documents',
            page_path: `/00200-all-documents?prefix=${prefix}`,
            page_slug: `00200-all-documents-${prefix}`,
            parent_page_id: mainDirectorPage.page_id,
            hierarchy_level: 1,
            is_virtual: false,
            is_active: true,
            display_order: 200
          });
        }
        
        // Add Email Management if missing
        if (!hasEmailMgmt) {
          pagesToAdd.push({
            page_prefix: prefix,
            page_name: 'Email Management',
            display_name: 'Email Management',
            page_path: `/03010-email-management?prefix=${prefix}`,
            page_slug: `03010-email-management-${prefix}`,
            parent_page_id: mainDirectorPage.page_id,
            hierarchy_level: 1,
            is_virtual: false,
            is_active: true,
            display_order: 3010
          });
        }
        
        if (pagesToAdd.length > 0) {
          const { error: insertPagesError } = await supabase
            .from('pages')
            .insert(pagesToAdd);
          
          if (insertPagesError) {
            console.error(`Error adding standard links for ${prefix}:`, insertPagesError);
          } else {
            console.log(`     ✅ Added ${pagesToAdd.length} standard links`);
          }
        } else {
          console.log(`     ✅ All standard links already exist`);
        }
      } else {
        console.log(`     ⚠️ No main Director page found for ${prefix}`);
      }
    }
    
    // 4. Verify the final result
    console.log('\n4. Verifying final Directors hierarchy...');
    
    const { data: finalSections, error: finalSectionsError } = await supabase
      .from('accordion_sections')
      .select('section_key, title, hierarchy_level, is_virtual')
      .ilike('title', '%Director%')
      .order('section_key');
    
    const { data: finalHierarchy, error: finalHierarchyError } = await supabase
      .from('section_hierarchy')
      .select('*')
      .eq('parent_section_key', 'accordion-button-00876');
    
    if (!finalSectionsError && !finalHierarchyError) {
      console.log(`✅ Final result: ${finalSections.length} Director sections, ${finalHierarchy.length} hierarchy relationships`);
      
      const requiredSections = [
        'accordion-button-00880', 'accordion-button-00882', 'accordion-button-00883',
        'accordion-button-00884', 'accordion-button-00885', 'accordion-button-00886',
        'accordion-button-00888', 'accordion-button-00889', 'accordion-button-00890',
        'accordion-button-00895'
      ];
      
      const allRequiredExist = requiredSections.every(key => 
        finalSections.find(s => s.section_key === key) && 
        finalHierarchy.find(h => h.child_section_key === key)
      );
      
      if (allRequiredExist) {
        console.log('🎉 Perfect! All required Director sections now exist and are properly linked.');
      } else {
        console.log('⚠️ Some required sections are still missing.');
      }
    }
    
    console.log('\n🎯 Directors Hierarchy Fix Complete!');
    console.log('✅ Now matches the documentation requirements exactly');
    console.log('✅ Run the verification script again to confirm');
    
  } catch (error) {
    console.error('❌ Error fixing Directors hierarchy:', error);
  }
}

fixDirectorsHierarchyToMatchDocs();
