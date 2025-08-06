const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function analyzePageHierarchy() {
  console.log('🔍 Analyzing page hierarchy...');
  
  const { data: pages, error } = await supabase
    .from('pages')
    .select('*')
    .order('page_prefix');
    
  if (error) {
    console.error('❌ Error:', error);
    return;
  }
  
  console.log('📄 Total pages:', pages.length);
  
  // Group by parent_page_id
  const parentPages = pages.filter(p => !p.parent_page_id);
  const childPages = pages.filter(p => p.parent_page_id);
  
  console.log('\n📋 PARENT PAGES (Top-level links):');
  parentPages.forEach(page => {
    console.log(`  ${page.page_prefix} - ${page.page_name}`);
  });
  
  console.log('\n📋 CHILD PAGES (Sub-buttons):');
  childPages.forEach(page => {
    const parent = pages.find(p => p.page_id === page.parent_page_id);
    console.log(`  ${page.page_prefix} - ${page.page_name} (parent: ${parent?.page_prefix || 'unknown'})`);
  });
  
  console.log('\n🔗 HIERARCHY STRUCTURE:');
  parentPages.forEach(parent => {
    const children = childPages.filter(c => c.parent_page_id === parent.page_id);
    console.log(`${parent.page_prefix} - ${parent.page_name}`);
    children.forEach(child => {
      console.log(`  └── ${child.page_prefix} - ${child.page_name}`);
    });
  });
}

analyzePageHierarchy().catch(console.error);
