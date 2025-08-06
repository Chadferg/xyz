const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

async function getCompleteSchema() {
  console.log('=== GETTING COMPLETE ACCORDION_SECTIONS SCHEMA ===\n');
  
  try {
    // Get all data to understand the complete structure
    const { data: accordionSections, error } = await supabase
      .from('accordion_sections')
      .select('*')
      .order('option_id');
    
    if (error) {
      console.log('Error:', error.message);
      return;
    }
    
    console.log('=== COMPLETE FIELD ANALYSIS ===');
    
    // Analyze each field
    const fields = Object.keys(accordionSections[0]);
    console.log('All fields:', fields.join(', '));
    
    console.log('\n=== FIELD VALUE ANALYSIS ===');
    
    // Analyze sector values
    const sectors = [...new Set(accordionSections.map(s => s.sector).filter(Boolean))];
    console.log('Sector values used:', sectors);
    
    // Analyze parent_section_key values
    const parents = [...new Set(accordionSections.map(s => s.parent_section_key).filter(Boolean))];
    console.log('Parent section keys used:', parents);
    
    // Show sample records with all fields
    console.log('\n=== SAMPLE RECORDS (showing all fields) ===');
    accordionSections.slice(0, 5).forEach(section => {
      console.log(`\nSection: ${section.section_key}`);
      fields.forEach(field => {
        console.log(`  ${field}: ${section[field]}`);
      });
    });
    
    // Check for NULL constraints by looking at data patterns
    console.log('\n=== NULL VALUE ANALYSIS ===');
    fields.forEach(field => {
      const nullCount = accordionSections.filter(s => s[field] === null || s[field] === undefined).length;
      const nonNullCount = accordionSections.length - nullCount;
      console.log(`${field}: ${nonNullCount} non-null, ${nullCount} null values`);
      
      if (nonNullCount === accordionSections.length) {
        console.log(`  ⚠️  ${field} appears to be NOT NULL (no null values found)`);
      }
    });
    
    // Show what values we need for new sections
    console.log('\n=== RECOMMENDED VALUES FOR NEW SECTIONS ===');
    console.log('Based on existing data patterns:');
    
    // Most common sector for contractor-type sections
    const sectorCounts = {};
    accordionSections.forEach(s => {
      if (s.sector) {
        sectorCounts[s.sector] = (sectorCounts[s.sector] || 0) + 1;
      }
    });
    
    console.log('Sector usage:');
    Object.entries(sectorCounts).forEach(([sector, count]) => {
      console.log(`  ${sector}: ${count} sections`);
    });
    
    // Check if there are any contractor-related sections already
    const contractorSections = accordionSections.filter(s => 
      s.title && (s.title.toLowerCase().includes('contract') || s.section_key.includes('200'))
    );
    
    console.log('\nExisting contractor-related sections:');
    contractorSections.forEach(s => {
      console.log(`  ${s.section_key}: title="${s.title}", sector="${s.sector}"`);
    });
    
  } catch (e) {
    console.log('Error:', e.message);
  }
}

getCompleteSchema();
