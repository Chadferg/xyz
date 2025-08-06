import supabase from './server/src/config/supabase.js';

async function compareDirectorsHierarchyWithDocs() {
  console.log('🔍 Comparing Directors Hierarchy with Documentation Requirements...');
  
  try {
    // Documentation specifies this Directors hierarchy:
    const requiredDirectorsStructure = [
      '00880 - Board of Directors',
      '00882 - Director Construction', 
      '00883 - Director Contracts',
      '00884 - Director Engineering',
      '00885 - Director HSE',
      '00886 - Director Logistics',
      '00888 - Director Procurement',
      '00889 - Director Finance',
      '00890 - Director Projects',
      '00895 - Director Project'
    ];
    
    console.log('\n📋 Required Directors Structure (from documentation):');
    console.log('00876 - Directors (main button)');
    requiredDirectorsStructure.forEach(item => {
      console.log(`  ├── ${item} (sub-button)`);
      const prefix = item.split(' - ')[0];
      console.log(`  │   ├── ${item} (link)`);
      console.log(`  │   ├── 00200 - All Documents (link)`);
      console.log(`  │   └── 03010 - Email Management (link)`);
    });
    
    // 1. Check what we have in accordion_sections
    console.log('\n1. Current accordion_sections for Directors:');
    const { data: sections, error: sectionsError } = await supabase
      .from('accordion_sections')
      .select('section_key, title, hierarchy_level, is_virtual')
      .ilike('title', '%Director%')
      .order('section_key');
    
    if (sectionsError) {
      console.error('Error fetching sections:', sectionsError);
      return;
    }
    
    console.log(`Found ${sections.length} Director sections:`);
    sections.forEach(section => {
      console.log(`   - ${section.section_key}: ${section.title} (level: ${section.hierarchy_level}, virtual: ${section.is_virtual})`);
    });
    
    // 2. Check section_hierarchy relationships
    console.log('\n2. Current section_hierarchy relationships:');
    const { data: hierarchy, error: hierarchyError } = await supabase
      .from('section_hierarchy')
      .select('*')
      .eq('parent_section_key', 'accordion-button-00876');
    
    if (hierarchyError) {
      console.error('Error fetching hierarchy:', hierarchyError);
      return;
    }
    
    console.log(`Found ${hierarchy.length} hierarchy relationships:`);
    hierarchy.forEach(rel => {
      const childSection = sections.find(s => s.section_key === rel.child_section_key);
      console.log(`   - ${rel.child_section_key}: ${childSection?.title || 'Unknown'}`);
    });
    
    // 3. Compare with documentation requirements
    console.log('\n3. Comparison Analysis:');
    
    const requiredPrefixes = requiredDirectorsStructure.map(item => {
      const prefix = item.split(' - ')[0];
      return `accordion-button-${prefix}`;
    });
    
    console.log('\n✅ Required sections (from docs):');
    requiredPrefixes.forEach(prefix => {
      const exists = sections.find(s => s.section_key === prefix);
      const hasHierarchy = hierarchy.find(h => h.child_section_key === prefix);
      console.log(`   - ${prefix}: ${exists ? '✅ EXISTS' : '❌ MISSING'} | Hierarchy: ${hasHierarchy ? '✅ LINKED' : '❌ NOT LINKED'}`);
    });
    
    console.log('\n📋 Extra sections (not in docs):');
    sections.forEach(section => {
      if (section.section_key !== 'accordion-button-00876' && !requiredPrefixes.includes(section.section_key)) {
        console.log(`   - ${section.section_key}: ${section.title} (EXTRA)`);
      }
    });
    
    // 4. Check pages for each required Director section
    console.log('\n4. Pages validation for each Director section:');
    const { data: pages, error: pagesError } = await supabase
      .from('pages')
      .select('*')
      .eq('is_active', true);
    
    if (pagesError) {
      console.error('Error fetching pages:', pagesError);
      return;
    }
    
    for (const requiredItem of requiredDirectorsStructure) {
      const prefix = requiredItem.split(' - ')[0];
      const directorPages = pages.filter(page => page.page_prefix === prefix);
      
      console.log(`\n   ${requiredItem}:`);
      console.log(`     - Pages with prefix ${prefix}: ${directorPages.length}`);
      
      if (directorPages.length > 0) {
        directorPages.forEach(page => {
          console.log(`       * ${page.page_prefix}: ${page.page_name}`);
        });
        
        // Check for required standard links
        const hasAllDocs = directorPages.some(p => p.page_name === 'All Documents');
        const hasEmailMgmt = directorPages.some(p => p.page_name === 'Email Management' || p.page_name === 'Email Mgmt');
        
        console.log(`     - Has 'All Documents': ${hasAllDocs ? '✅' : '❌'}`);
        console.log(`     - Has 'Email Management': ${hasEmailMgmt ? '✅' : '❌'}`);
      } else {
        console.log(`     ⚠️ No pages found for prefix ${prefix}`);
      }
    }
    
    // 5. Summary and recommendations
    console.log('\n🎯 Summary and Recommendations:');
    
    const missingFromDocs = requiredPrefixes.filter(prefix => 
      !sections.find(s => s.section_key === prefix)
    );
    
    const missingHierarchy = requiredPrefixes.filter(prefix => 
      !hierarchy.find(h => h.child_section_key === prefix)
    );
    
    if (missingFromDocs.length === 0 && missingHierarchy.length === 0) {
      console.log('✅ Perfect match! All required Director sections exist and are properly linked.');
    } else {
      if (missingFromDocs.length > 0) {
        console.log(`❌ Missing sections: ${missingFromDocs.length}`);
        missingFromDocs.forEach(prefix => console.log(`   - ${prefix}`));
      }
      
      if (missingHierarchy.length > 0) {
        console.log(`❌ Missing hierarchy links: ${missingHierarchy.length}`);
        missingHierarchy.forEach(prefix => console.log(`   - ${prefix}`));
      }
    }
    
    // Check for the specific issue mentioned in docs
    const hasFinanceSection = sections.find(s => s.section_key === 'accordion-button-00889');
    const hasFinanceHierarchy = hierarchy.find(h => h.child_section_key === 'accordion-button-00889');
    
    console.log(`\n🔍 Finance Director (00889) Check:`);
    console.log(`   - Section exists: ${hasFinanceSection ? '✅' : '❌'}`);
    console.log(`   - Hierarchy linked: ${hasFinanceHierarchy ? '✅' : '❌'}`);
    
    if (!hasFinanceSection) {
      console.log(`   ⚠️ Missing accordion-button-00889 (Director Finance) - this is required by docs`);
    }
    
  } catch (error) {
    console.error('❌ Error comparing hierarchy:', error);
  }
}

compareDirectorsHierarchyWithDocs();
