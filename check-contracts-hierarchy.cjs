require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase configuration');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkContractsHierarchy() {
  console.log('🔍 Checking Contracts hierarchy in database...');
  
  try {
    // Get all pages
    const { data: pages, error } = await supabase
      .from('pages')
      .select('*');
    
    if (error) {
      console.error('Error fetching pages:', error);
      return;
    }
    
    console.log(`📊 Found ${pages.length} total pages`);
    
    // Look for Contracts-related pages by prefix
    const contractsPages = pages.filter(p => 
      p.page_prefix === '00400' || 
      p.page_prefix === '00425' || 
      p.page_prefix === '00435'
    );
    
    console.log('\n📋 Contracts Section Analysis:');
    contractsPages.forEach(page => {
      console.log(`  ${page.page_prefix} - ${page.page_name} (parent: ${page.parent_page_id || 'root'})`);
    });
    
    // Check if we have the correct hierarchy
    const contracts = contractsPages.find(p => p.page_prefix === '00400');
    const preAward = contractsPages.find(p => p.page_prefix === '00425');
    const postAward = contractsPages.find(p => p.page_prefix === '00435');
    
    console.log('\n🔍 Hierarchy Check:');
    console.log('Contracts (00400):', contracts ? `Found - ${contracts.page_name}` : 'Not found');
    console.log('Pre-award (00425):', preAward ? `Found - parent: ${preAward.parent_page_id || 'root'}` : 'Not found');
    console.log('Post-award (00435):', postAward ? `Found - parent: ${postAward.parent_page_id || 'root'}` : 'Not found');
    
    // Check if pre/post award have 00400 as parent
    if (preAward && preAward.parent_page_id !== '00400') {
      console.log('❌ Pre-award (00425) should have parent 00400, but has:', preAward.parent_page_id);
    }
    if (postAward && postAward.parent_page_id !== '00400') {
      console.log('❌ Post-award (00435) should have parent 00400, but has:', postAward.parent_page_id);
    }
    
    // Show all root pages (no parent)
    const rootPages = pages.filter(p => !p.parent_page_id);
    console.log('\n🌳 Root pages:', rootPages.map(p => `${p.page_prefix} - ${p.page_name}`));
    
  } catch (error) {
    console.error('Error:', error);
  }
}

checkContractsHierarchy();
