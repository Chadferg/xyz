const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

async function checkAccordionTables() {
  console.log('=== CHECKING ACCORDION TABLE STRUCTURE ===\n');
  
  try {
    // Check what accordion-related tables exist
    const { data: tables, error: tablesError } = await supabase
      .rpc('get_table_names');
    
    if (tablesError) {
      console.log('Error getting table names, trying alternative method...');
      
      // Try to query each table directly
      const tablesToCheck = ['sections', 'accordion_sections', 'section_pages', 'section_organization_mapping'];
      
      for (const tableName of tablesToCheck) {
        try {
          const { data, error } = await supabase
            .from(tableName)
            .select('*')
            .limit(1);
          
          if (error) {
            console.log(`❌ Table "${tableName}" does not exist or has error: ${error.message}`);
          } else {
            console.log(`✅ Table "${tableName}" exists`);
            
            // Get column info
            const { data: columns, error: colError } = await supabase
              .from(tableName)
              .select('*')
              .limit(0);
            
            if (!colError && data.length === 0) {
              // Get first row to see structure
              const { data: sample, error: sampleError } = await supabase
                .from(tableName)
                .select('*')
                .limit(1);
              
              if (sample && sample.length > 0) {
                console.log(`   Columns: ${Object.keys(sample[0]).join(', ')}`);
              } else {
                console.log(`   Table is empty`);
              }
            }
          }
        } catch (e) {
          console.log(`❌ Table "${tableName}" check failed: ${e.message}`);
        }
      }
    }
    
    // Check section_organization_mapping foreign key constraints
    console.log('\n=== CHECKING FOREIGN KEY CONSTRAINTS ===');
    
    try {
      const { data: constraints, error: constraintError } = await supabase
        .rpc('get_foreign_keys', { table_name: 'section_organization_mapping' });
      
      if (constraintError) {
        console.log('Could not get foreign key info directly, checking manually...');
        
        // Try to see what the actual constraint references
        const { data: testData, error: testError } = await supabase
          .from('section_organization_mapping')
          .select('*')
          .limit(1);
        
        if (testError) {
          console.log(`section_organization_mapping error: ${testError.message}`);
        } else {
          console.log('section_organization_mapping table exists and is accessible');
        }
      }
    } catch (e) {
      console.log(`Foreign key check error: ${e.message}`);
    }
    
    // Check if sections table has the right structure
    console.log('\n=== CHECKING SECTIONS TABLE STRUCTURE ===');
    
    try {
      const { data: sectionsData, error: sectionsError } = await supabase
        .from('sections')
        .select('*')
        .limit(3);
      
      if (sectionsError) {
        console.log(`Sections table error: ${sectionsError.message}`);
      } else {
        console.log('Sections table sample data:');
        sectionsData.forEach(section => {
          console.log(`  - ${section.section_key}: ${section.section_name}`);
        });
      }
    } catch (e) {
      console.log(`Sections table check error: ${e.message}`);
    }
    
    // Check section_organization_mapping structure
    console.log('\n=== CHECKING SECTION_ORGANIZATION_MAPPING STRUCTURE ===');
    
    try {
      const { data: mappingData, error: mappingError } = await supabase
        .from('section_organization_mapping')
        .select('*')
        .limit(3);
      
      if (mappingError) {
        console.log(`section_organization_mapping error: ${mappingError.message}`);
      } else {
        console.log('section_organization_mapping sample data:');
        mappingData.forEach(mapping => {
          console.log(`  - ${mapping.section_key} -> ${mapping.organization_id}`);
        });
      }
    } catch (e) {
      console.log(`section_organization_mapping check error: ${e.message}`);
    }
    
  } catch (e) {
    console.log('General error:', e.message);
  }
}

checkAccordionTables();
