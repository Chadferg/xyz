require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase configuration');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function fixContractsHierarchy() {
  console.log('🔧 Fixing Contracts hierarchy...');
  
  try {
    // Get all pages
    const { data: pages, error } = await supabase
      .from('pages')
      .select('*');
    
    if (error) {
      console.error('Error fetching pages:', error);
      return;
    }
    
    // Find the Contracts page (00400)
    const contractsPage = pages.find(p => p.page_prefix === '00400');
    if (!contractsPage) {
      console.error('❌ Contracts page (00400) not found');
      return;
    }
    
    console.log(`✅ Found Contracts page: ${contractsPage.page_id} (${contractsPage.page_prefix} - ${contractsPage.page_name})`);
    
    // Find Pre-award and Post-award pages
    const preAwardPage = pages.find(p => p.page_prefix === '00425');
    const postAwardPage = pages.find(p => p.page_prefix === '00435');
    
    if (!preAwardPage || !postAwardPage) {
      console.error('❌ Pre-award or Post-award pages not found');
      return;
    }
    
    console.log(`✅ Found Pre-award: ${preAwardPage.page_id} (${preAwardPage.page_prefix})`);
    console.log(`✅ Found Post-award: ${postAwardPage.page_id} (${postAwardPage.page_prefix})`);
    
    // Update the parent_page_id for Pre-award and Post-award to point to Contracts
    console.log('\n🔄 Updating hierarchy...');
    
    // Update Pre-award
    const { error: preAwardError } = await supabase
      .from('pages')
      .update({ parent_page_id: contractsPage.page_id })
      .eq('page_prefix', '00425');
    
    if (preAwardError) {
      console.error('❌ Error updating Pre-award:', preAwardError);
    } else {
      console.log('✅ Pre-award (00425) parent updated to Contracts (00400)');
    }
    
    // Update Post-award
    const { error: postAwardError } = await supabase
      .from('pages')
      .update({ parent_page_id: contractsPage.page_id })
      .eq('page_prefix', '00435');
    
    if (postAwardError) {
      console.error('❌ Error updating Post-award:', postAwardError);
    } else {
      console.log('✅ Post-award (00435) parent updated to Contracts (00400)');
    }
    
    console.log('\n✅ Contracts hierarchy fixed successfully!');
    
  } catch (error) {
    console.error('Error:', error);
  }
}

fixContractsHierarchy();
