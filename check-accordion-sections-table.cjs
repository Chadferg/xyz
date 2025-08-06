const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

async function checkAccordionSectionsTable() {
  console.log('=== CHECKING ACCORDION_SECTIONS TABLE ===\n');
  
  try {
    // Check accordion_sections table structure and data
    const { data: accordionSections, error: accordionError } = await supabase
      .from('accordion_sections')
      .select('*')
      .order('display_order');
    
    if (accordionError) {
      console.log(`accordion_sections error: ${accordionError.message}`);
    } else {
      console.log(`Found ${accordionSections.length} accordion sections:`);
      accordionSections.forEach(section => {
        console.log(`  - ${section.section_key || section.id}: ${section.section_name || section.name}`);
      });
      
      if (accordionSections.length > 0) {
        console.log('\nSample accordion_sections structure:');
        console.log('Columns:', Object.keys(accordionSections[0]).join(', '));
      }
    }
    
    // Check sections table for comparison
    console.log('\n=== COMPARING WITH SECTIONS TABLE ===');
    
    const { data: sections, error: sectionsError } = await supabase
      .from('sections')
      .select('*')
      .order('display_order');
    
    if (sectionsError) {
      console.log(`sections error: ${sectionsError.message}`);
    } else {
      console.log(`Found ${sections.length} sections:`);
      sections.forEach(section => {
        console.log(`  - ${section.section_key}: ${section.section_name}`);
      });
    }
    
    // Check which table the foreign key actually references
    console.log('\n=== CHECKING FOREIGN KEY REFERENCE ===');
    
    // Try inserting a test section to see which table is referenced
    const testSectionKey = 'test-section-key-12345';
    
    try {
      // First try inserting into sections table
      const { data: insertSections, error: insertSectionsError } = await supabase
        .from('sections')
        .insert({
          section_key: testSectionKey,
          section_name: 'Test Section',
          display_order: 999
        })
        .select();
      
      if (!insertSectionsError) {
        console.log('✅ Successfully inserted test section into sections table');
        
        // Now try to reference it in section_organization_mapping
        const { data: orgs } = await supabase
          .from('organizations')
          .select('id')
          .limit(1);
        
        if (orgs && orgs.length > 0) {
          const { data: insertMapping, error: insertMappingError } = await supabase
            .from('section_organization_mapping')
            .insert({
              section_key: testSectionKey,
              organization_id: orgs[0].id,
              is_visible: true
            });
          
          if (!insertMappingError) {
            console.log('✅ Foreign key references sections table');
            
            // Clean up test data
            await supabase.from('section_organization_mapping').delete().eq('section_key', testSectionKey);
            await supabase.from('sections').delete().eq('section_key', testSectionKey);
          } else {
            console.log('❌ Foreign key does NOT reference sections table:', insertMappingError.message);
          }
        }
      } else {
        console.log('❌ Could not insert into sections table:', insertSectionsError.message);
      }
    } catch (e) {
      console.log('Error during foreign key test:', e.message);
    }
    
    // Try the same with accordion_sections
    try {
      const { data: insertAccordion, error: insertAccordionError } = await supabase
        .from('accordion_sections')
        .insert({
          section_key: testSectionKey,
          section_name: 'Test Section',
          display_order: 999
        })
        .select();
      
      if (!insertAccordionError) {
        console.log('✅ Successfully inserted test section into accordion_sections table');
        
        // Now try to reference it in section_organization_mapping
        const { data: orgs } = await supabase
          .from('organizations')
          .select('id')
          .limit(1);
        
        if (orgs && orgs.length > 0) {
          const { data: insertMapping, error: insertMappingError } = await supabase
            .from('section_organization_mapping')
            .insert({
              section_key: testSectionKey,
              organization_id: orgs[0].id,
              is_visible: true
            });
          
          if (!insertMappingError) {
            console.log('✅ Foreign key references accordion_sections table');
            
            // Clean up test data
            await supabase.from('section_organization_mapping').delete().eq('section_key', testSectionKey);
            await supabase.from('accordion_sections').delete().eq('section_key', testSectionKey);
          } else {
            console.log('❌ Foreign key does NOT reference accordion_sections table:', insertMappingError.message);
          }
        }
      } else {
        console.log('❌ Could not insert into accordion_sections table:', insertAccordionError.message);
      }
    } catch (e) {
      console.log('Error during accordion_sections foreign key test:', e.message);
    }
    
  } catch (e) {
    console.log('General error:', e.message);
  }
}

checkAccordionSectionsTable();
