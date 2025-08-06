import supabase from './server/src/config/supabase.js';

async function analyzeAccordionSchema() {
  console.log('🔍 Analyzing current accordion schema...');
  
  try {
    // Get accordion_sections table structure
    console.log('\n=== ACCORDION_SECTIONS TABLE ===');
    const { data: sectionsData, error: sectionsError } = await supabase
      .from('accordion_sections')
      .select('*')
      .limit(5);
    
    if (sectionsError) {
      console.error('Error fetching accordion_sections:', sectionsError);
    } else {
      console.log('Sample data:', sectionsData);
    }
    
    // Get pages table structure
    console.log('\n=== PAGES TABLE ===');
    const { data: pagesData, error: pagesError } = await supabase
      .from('pages')
      .select('*')
      .limit(5);
    
    if (pagesError) {
      console.error('Error fetching pages:', pagesError);
    } else {
      console.log('Sample data:', pagesData);
    }
    
    // Check for existing columns
    console.log('\n=== COLUMN ANALYSIS ===');
    
    // Check accordion_sections columns
    const { data: sectionsColumns, error: sectionsColumnsError } = await supabase
      .from('accordion_sections')
      .select('*')
      .limit(1);
    
    if (!sectionsColumnsError && sectionsColumns && sectionsColumns.length > 0) {
      console.log('accordion_sections columns:');
      Object.keys(sectionsColumns[0]).forEach(col => {
        console.log(`  - ${col}`);
      });
    }
    
    // Check pages columns
    const { data: pagesColumns, error: pagesColumnsError } = await supabase
      .from('pages')
      .select('*')
      .limit(1);
    
    if (!pagesColumnsError && pagesColumns && pagesColumns.length > 0) {
      console.log('pages columns:');
      Object.keys(pagesColumns[0]).forEach(col => {
        console.log(`  - ${col}`);
      });
    }
    
    // Analyze Directors-related data
    console.log('\n=== DIRECTORS ANALYSIS ===');
    const { data: directorsSections, error: directorsError } = await supabase
      .from('accordion_sections')
      .select('*')
      .or('section_key.like.%008%,title.like.%Director%')
      .order('display_order');
    
    if (!directorsError) {
      console.log('Directors-related sections:');
      directorsSections.forEach(section => {
        console.log(`  - ${section.section_key}: ${section.title} (order: ${section.display_order})`);
      });
    }
    
    const { data: directorsPages, error: directorsPagesError } = await supabase
      .from('pages')
      .select('*')
      .or('page_prefix.like.%008%,page_name.like.%Director%')
      .order('display_order');
    
    if (!directorsPagesError) {
      console.log('Directors-related pages:');
      directorsPages.forEach(page => {
        console.log(`  - ${page.page_prefix}: ${page.page_name} (parent: ${page.parent_page_id}, order: ${page.display_order})`);
      });
    }
    
  } catch (error) {
    console.error('Error analyzing schema:', error);
  }
}

analyzeAccordionSchema();
