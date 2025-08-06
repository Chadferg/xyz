require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase configuration');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkHierarchy() {
  console.log('🔍 Checking accordion hierarchy in database...');
  
  try {
    // Check pages table structure
    const { data: pages, error } = await supabase
      .from('pages')
      .select('*')
      .order('sort_order');
    
    if (error) {
      console.error('Error fetching pages:', error);
      return;
    }
    
    console.log(`📊 Found ${pages.length} pages in database`);
    
    // Group by parent_id to see hierarchy
    const hierarchy = {};
    const rootPages = [];
    
    pages.forEach(page => {
      const parent = page.parent_id || 'root';
      if (!hierarchy[parent]) {
        hierarchy[parent] = [];
      }
      hierarchy[parent].push({
        page_id: page.page_id,
        page_name: page.page_name,
        parent_id: page.parent_id,
        sort_order: page.sort_order
      });
      
      if (!page.parent_id) {
        rootPages.push(page);
      }
    });
    
    console.log('\n🏗️  Hierarchy Analysis:');
    console.log('Root pages:', rootPages.map(p => `${p.page_id} - ${p.page_name}`));
    
    // Check specifically for Contracts hierarchy
    console.log('\n📋 Contracts Section Analysis:');
    const contractsPages = pages.filter(p => p.page_id.startsWith('004'));
    contractsPages.forEach(page => {
      console.log(`  ${page.page_id} - ${page.page_name} (parent: ${page.parent_id || 'root'})`);
    });
    
    // Check if 00425 and 00435 have parent_id = '00400'
    const preAward = pages.find(p => p.page_id === '00425');
    const postAward = pages.find(p => p.page_id === '00435');
    const contracts = pages.find(p => p.page_id === '00400');
    
    console.log('\n🔍 Specific Checks:');
    console.log('Contracts (00400):', contracts ? `Found - ${contracts.page_name}` : 'Not found');
    console.log('Pre-award (00425):', preAward ? `Found - parent: ${preAward.parent_id || 'root'}` : 'Not found');
    console.log('Post-award (00435):', postAward ? `Found - parent: ${postAward.parent_id || 'root'}` : 'Not found');
    
    // Check for duplicates
    const pageIds = pages.map(p => p.page_id);
    const duplicates = pageIds.filter((id, index) => pageIds.indexOf(id) !== index);
    if (duplicates.length > 0) {
      console.log('\n⚠️  Duplicate page_ids found:', duplicates);
    } else {
      console.log('\n✅ No duplicate page_ids found');
    }
    
  } catch (error) {
    console.error('Error:', error);
  }
}

checkHierarchy();
