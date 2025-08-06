const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

async function analyzeSectionsTables() {
  console.log('=== ANALYZING SECTIONS TABLES OVERLAP ===\n');
  
  try {
    // Get data from both tables
    const { data: accordionSections, error: accordionError } = await supabase
      .from('accordion_sections')
      .select('*')
      .order('display_order');
    
    const { data: sections, error: sectionsError } = await supabase
      .from('sections')
      .select('*')
      .order('display_order');
    
    if (accordionError) {
      console.log('Error with accordion_sections:', accordionError.message);
      return;
    }
    
    if (sectionsError) {
      console.log('Error with sections:', sectionsError.message);
      return;
    }
    
    console.log('=== TABLE COMPARISON ===');
    console.log(`accordion_sections: ${accordionSections.length} records`);
    console.log(`sections: ${sections.length} records`);
    
    // Compare structures
    console.log('\n=== STRUCTURE COMPARISON ===');
    if (accordionSections.length > 0) {
      console.log('accordion_sections columns:', Object.keys(accordionSections[0]).join(', '));
    }
    if (sections.length > 0) {
      console.log('sections columns:', Object.keys(sections[0]).join(', '));
    }
    
    // Find overlapping section_keys
    console.log('\n=== OVERLAPPING SECTION KEYS ===');
    const accordionKeys = new Set(accordionSections.map(s => s.section_key));
    const sectionsKeys = new Set(sections.map(s => s.section_key));
    
    const overlap = [...accordionKeys].filter(key => sectionsKeys.has(key));
    const accordionOnly = [...accordionKeys].filter(key => !sectionsKeys.has(key));
    const sectionsOnly = [...sectionsKeys].filter(key => !accordionKeys.has(key));
    
    console.log(`Overlapping keys (${overlap.length}):`, overlap.slice(0, 10).join(', '), overlap.length > 10 ? '...' : '');
    console.log(`Only in accordion_sections (${accordionOnly.length}):`, accordionOnly.slice(0, 10).join(', '), accordionOnly.length > 10 ? '...' : '');
    console.log(`Only in sections (${sectionsOnly.length}):`, sectionsOnly.slice(0, 10).join(', '), sectionsOnly.length > 10 ? '...' : '');
    
    // Check which table is referenced by foreign keys
    console.log('\n=== FOREIGN KEY USAGE ===');
    
    // Check section_organization_mapping
    const { data: mappings, error: mappingError } = await supabase
      .from('section_organization_mapping')
      .select('section_key')
      .limit(5);
    
    if (!mappingError && mappings.length > 0) {
      console.log('section_organization_mapping references these keys:', mappings.map(m => m.section_key).join(', '));
      
      // Check which table these keys exist in
      const mappingKeys = mappings.map(m => m.section_key);
      const inAccordion = mappingKeys.filter(key => accordionKeys.has(key));
      const inSections = mappingKeys.filter(key => sectionsKeys.has(key));
      
      console.log(`Keys found in accordion_sections: ${inAccordion.length}/${mappingKeys.length}`);
      console.log(`Keys found in sections: ${inSections.length}/${mappingKeys.length}`);
    }
    
    // Check section_pages
    const { data: pagesMappings, error: pagesError } = await supabase
      .from('section_pages')
      .select('section_key')
      .limit(5);
    
    if (!pagesError && pagesMappings.length > 0) {
      console.log('section_pages references these keys:', pagesMappings.map(m => m.section_key).join(', '));
    } else if (pagesError) {
      console.log('section_pages error:', pagesError.message);
    } else {
      console.log('section_pages table is empty');
    }
    
    // Analyze data richness
    console.log('\n=== DATA RICHNESS ANALYSIS ===');
    
    console.log('\naccordion_sections sample data:');
    accordionSections.slice(0, 3).forEach(section => {
      console.log(`  ${section.section_key}: title="${section.title}", sector="${section.sector}", parent="${section.parent_section_key}"`);
    });
    
    console.log('\nsections sample data:');
    sections.slice(0, 3).forEach(section => {
      console.log(`  ${section.section_key}: name="${section.section_name}", desc="${section.section_description}", icon="${section.section_icon}"`);
    });
    
    // Recommendation
    console.log('\n=== RECOMMENDATION ===');
    
    if (accordionSections.length > sections.length) {
      console.log('🎯 RECOMMENDATION: Use accordion_sections as primary table');
      console.log('   - Has more data (' + accordionSections.length + ' vs ' + sections.length + ')');
      console.log('   - Already referenced by foreign keys');
      console.log('   - Has additional fields like sector, parent_section_key');
    } else if (sections.length > accordionSections.length) {
      console.log('🎯 RECOMMENDATION: Consider migrating to sections table');
      console.log('   - Has more structured data');
      console.log('   - Better field names (section_name vs title)');
      console.log('   - Has description and icon fields');
    } else {
      console.log('🎯 RECOMMENDATION: Consolidate tables');
      console.log('   - Both tables have similar amounts of data');
      console.log('   - Choose based on which has better foreign key relationships');
    }
    
  } catch (e) {
    console.log('Analysis error:', e.message);
  }
}

analyzeSectionsTables();
