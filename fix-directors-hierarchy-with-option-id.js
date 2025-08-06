import supabase from './server/src/config/supabase.js';

async function fixDirectorsHierarchyWithOptionId() {
  console.log('🔧 Fixing Directors Hierarchy with Proper Option ID...');
  
  try {
    // First, check the schema of accordion_sections to understand required fields
    console.log('\n1. Checking accordion_sections schema...');
    
    // Get an existing Director section to see the structure
    const { data: existingSection, error: schemaError } = await supabase
      .from('accordion_sections')
      .select('*')
      .eq('section_key', 'accordion-button-00884')
      .single();
    
    if (schemaError) {
      console.error('Error checking schema:', schemaError);
      return;
    }
    
    console.log('✅ Sample section structure:', Object.keys(existingSection));
    console.log('   option_id:', existingSection.option_id);
    
    // 2. Create missing accordion-button-00889 with proper option_id
    console.log('\n2. Creating missing accordion-button-00889 (Director Finance)...');
    
    const { data: checkExisting, error: checkError } = await supabase
      .from('accordion_sections')
      .select('*')
      .eq('section_key', 'accordion-button-00889')
      .single();
    
    if (checkError && checkError.code !== 'PGRST116') {
      console.error('Error checking existing section:', checkError);
      return;
    }
    
    if (!checkExisting) {
      // Create the missing Director Finance section with proper option_id
      const { data: newSection, error: insertError } = await supabase
        .from('accordion_sections')
        .insert({
          section_key: 'accordion-button-00889',
          title: 'Director Finance',
          hierarchy_level: 1,
          is_virtual: true,
          is_active: true,
          sector: 'global',
          display_order: 889,
          option_id: 889 // Use the numeric part as option_id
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
    
    // 3. Remove extra sections that are not in documentation
    console.log('\n3. Cleaning up extra sections not in documentation...');
    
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
    
    // 4. Verify the final result matches documentation
    console.log('\n4. Verifying final Directors hierarchy matches documentation...');
    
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
      
      // Check against documentation requirements
      const requiredSections = [
        'accordion-button-00880', 'accordion-button-00882', 'accordion-button-00883',
        'accordion-button-00884', 'accordion-button-00885', 'accordion-button-00886',
        'accordion-button-00888', 'accordion-button-00889', 'accordion-button-00890',
        'accordion-button-00895'
      ];
      
      console.log('\n📋 Documentation compliance check:');
      let allCompliant = true;
      
      for (const requiredKey of requiredSections) {
        const sectionExists = finalSections.find(s => s.section_key === requiredKey);
        const hierarchyExists = finalHierarchy.find(h => h.child_section_key === requiredKey);
        
        const status = sectionExists && hierarchyExists ? '✅' : '❌';
        console.log(`   - ${requiredKey}: ${status} ${sectionExists?.title || 'MISSING'}`);
        
        if (!sectionExists || !hierarchyExists) {
          allCompliant = false;
        }
      }
      
      // Check for extra sections
      const extraFound = finalSections.filter(s => 
        s.section_key !== 'accordion-button-00876' && 
        !requiredSections.includes(s.section_key)
      );
      
      if (extraFound.length > 0) {
        console.log('\n📋 Extra sections found (not in docs):');
        extraFound.forEach(section => {
          console.log(`   - ${section.section_key}: ${section.title} (EXTRA)`);
          allCompliant = false;
        });
      }
      
      if (allCompliant && extraFound.length === 0) {
        console.log('\n🎉 Perfect! Directors hierarchy now matches documentation exactly.');
      } else {
        console.log('\n⚠️ Some discrepancies remain with documentation requirements.');
      }
    }
    
    console.log('\n🎯 Directors Hierarchy Fix Complete!');
    console.log('✅ Run the comparison script again to verify full compliance');
    
  } catch (error) {
    console.error('❌ Error fixing Directors hierarchy:', error);
  }
}

fixDirectorsHierarchyWithOptionId();
