const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function debugAccordionLinks() {
  console.log('🔍 Debugging accordion links...');
  
  // Test the pages query directly
  console.log('\n1. Testing pages query...');
  const { data: pages, error: pagesError } = await supabase
    .from('pages')
    .select('*');
    
  if (pagesError) {
    console.error('❌ Error fetching pages:', pagesError);
    return;
  }
  
  console.log(`✅ Found ${pages.length} pages`);
  
  // Show a few sample pages
  console.log('\n2. Sample pages:');
  pages.slice(0, 5).forEach(page => {
    console.log(`   ${page.page_prefix} - ${page.page_name} (parent: ${page.parent_page_id || 'none'})`);
  });
  
  // Test specific page lookups
  console.log('\n3. Testing specific page lookups...');
  
  // Look for 00100 page
  const page00100 = pages.find(p => p.page_prefix === '00100');
  console.log('00100 page:', page00100 ? `${page00100.page_prefix} - ${page00100.page_name}` : 'NOT FOUND');
  
  // Look for 00400 page
  const page00400 = pages.find(p => p.page_prefix === '00400');
  console.log('00400 page:', page00400 ? `${page00400.page_prefix} - ${page00400.page_name} (id: ${page00400.page_id})` : 'NOT FOUND');
  
  // Look for 00425 and 00435 pages
  const page00425 = pages.find(p => p.page_prefix === '00425');
  const page00435 = pages.find(p => p.page_prefix === '00435');
  console.log('00425 page:', page00425 ? `${page00425.page_prefix} - ${page00425.page_name} (parent: ${page00425.parent_page_id})` : 'NOT FOUND');
  console.log('00435 page:', page00435 ? `${page00435.page_prefix} - ${page00435.page_name} (parent: ${page00435.parent_page_id})` : 'NOT FOUND');
  
  // Check if parent IDs match
  if (page00400 && page00425 && page00435) {
    console.log('\n4. Parent-child relationship check:');
    console.log(`00400 page_id: ${page00400.page_id}`);
    console.log(`00425 parent_page_id: ${page00425.parent_page_id}`);
    console.log(`00435 parent_page_id: ${page00435.parent_page_id}`);
    console.log(`Match 00425: ${page00425.parent_page_id === page00400.page_id}`);
    console.log(`Match 00435: ${page00435.parent_page_id === page00400.page_id}`);
  }
  
  // Test the accordion sections
  console.log('\n5. Testing accordion sections...');
  const { data: sections, error: sectionsError } = await supabase
    .from('accordion_sections')
    .select('*')
    .eq('is_active', true)
    .order('display_order');
    
  if (sectionsError) {
    console.error('❌ Error fetching sections:', sectionsError);
    return;
  }
  
  console.log(`✅ Found ${sections.length} active sections`);
  
  // Find the 00400 section
  const section00400 = sections.find(s => s.section_key === 'accordion-button-00400');
  console.log('00400 section:', section00400 ? `${section00400.section_key} - ${section00400.title}` : 'NOT FOUND');
}

debugAccordionLinks().catch(console.error);
