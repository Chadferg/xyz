import supabase from './server/src/config/supabase.js';

async function diagnoseMissingHierarchy() {
  console.log('🔍 Diagnosing Missing Section Hierarchy...');
  
  try {
    // 1. Check what virtual Director sections exist
    console.log('\n1. Virtual Director sections that should be children:');
    const { data: virtualSections, error: virtualError } = await supabase
      .from('accordion_sections')
      .select('section_key, title, hierarchy_level, is_virtual')
      .eq('is_virtual', true)
      .ilike('title', '%Director%');
    
    if (virtualError) {
      console.error('Error fetching virtual sections:', virtualError);
    } else {
      console.log(`Found ${virtualSections.length} virtual Director sections:`);
      virtualSections.forEach(section => {
        console.log(`   - ${section.section_key}: ${section.title}`);
      });
    }
    
    // 2. Check if ANY hierarchy relationships exist
    console.log('\n2. All section hierarchy relationships:');
    const { data: allHierarchy, error: allHierarchyError } = await supabase
      .from('section_hierarchy')
      .select('*');
    
    if (allHierarchyError) {
      console.error('Error fetching all hierarchy:', allHierarchyError);
    } else {
      console.log(`Found ${allHierarchy.length} total hierarchy relationships:`);
      allHierarchy.forEach(rel => {
        console.log(`   - ${rel.parent_section_key} -> ${rel.child_section_key}`);
      });
    }
    
    // 3. What SHOULD be in section_hierarchy for Directors
    console.log('\n3. What SHOULD be in section_hierarchy table:');
    if (virtualSections && virtualSections.length > 0) {
      console.log('Missing relationships that should exist:');
      virtualSections.forEach(section => {
        console.log(`   - accordion-button-00876 -> ${section.section_key} (${section.title})`);
      });
      
      // 4. Generate the missing relationships
      console.log('\n4. SQL to fix the missing relationships:');
      console.log('INSERT INTO section_hierarchy (parent_section_key, child_section_key, is_virtual) VALUES');
      const insertStatements = virtualSections.map(section => 
        `  ('accordion-button-00876', '${section.section_key}', true)`
      );
      console.log(insertStatements.join(',\n') + ';');
    }
    
  } catch (error) {
    console.error('❌ Error diagnosing hierarchy:', error);
  }
}

diagnoseMissingHierarchy();
