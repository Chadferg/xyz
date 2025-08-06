import supabase from './server/src/config/supabase.js';

async function checkDirectorsData() {
  console.log('🔍 Checking Directors data...');
  
  try {
    // Check Directors sections
    console.log('\n=== DIRECTORS SECTIONS ===');
    const { data: directorsSections, error: directorsError } = await supabase
      .from('accordion_sections')
      .select('*')
      .or('section_key.like.%00876%,section_key.like.%0088%,title.like.%Director%')
      .order('display_order');
    
    if (directorsError) {
      console.error('Error fetching Directors sections:', directorsError);
    } else {
      directorsSections.forEach(section => {
        console.log(`  - ${section.section_key}: ${section.title} (order: ${section.display_order})`);
      });
    }
    
    // Check Directors pages
    console.log('\n=== DIRECTORS PAGES ===');
    const { data: directorsPages, error: pagesError } = await supabase
      .from('pages')
      .select('*')
      .or('page_prefix.like.%00876%,page_prefix.like.%0088%,page_name.like.%Director%')
      .order('display_order');
    
    if (pagesError) {
      console.error('Error fetching Directors pages:', pagesError);
    } else {
      directorsPages.forEach(page => {
        console.log(`  - ${page.page_prefix}: ${page.page_name} (parent: ${page.parent_page_id}, order: ${page.display_order})`);
      });
    }
    
    // Check column structure
    console.log('\n=== COLUMN STRUCTURE ===');
    const { data: sectionSample, error: sectionError } = await supabase
      .from('accordion_sections')
      .select('*')
      .limit(1);
    
    if (!sectionError && sectionSample && sectionSample.length > 0) {
      console.log('accordion_sections columns:');
      Object.keys(sectionSample[0]).forEach(col => {
        console.log(`  - ${col}`);
      });
    }
    
    const { data: pageSample, error: pageError } = await supabase
      .from('pages')
      .select('*')
      .limit(1);
    
    if (!pageError && pageSample && pageSample.length > 0) {
      console.log('pages columns:');
      Object.keys(pageSample[0]).forEach(col => {
        console.log(`  - ${col}`);
      });
    }
    
  } catch (error) {
    console.error('Error:', error);
  }
}

checkDirectorsData();
