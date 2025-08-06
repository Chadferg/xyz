require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase configuration');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkStructure() {
  console.log('🔍 Checking database structure...');
  
  try {
    // Get all pages without ordering
    const { data: pages, error } = await supabase
      .from('pages')
      .select('*')
      .limit(10);
    
    if (error) {
      console.error('Error fetching pages:', error);
      return;
    }
    
    console.log('📊 Sample pages:', pages);
    
    if (pages && pages.length > 0) {
      console.log('\n🔍 Available columns:', Object.keys(pages[0]));
    }
    
    // Get all pages to analyze hierarchy
    const { data: allPages } = await supabase
      .from('pages')
      .select('*');
    
    if (allPages) {
      console.log(`\n📊 Total pages: ${allPages.length}`);
      
      // Check for Contracts hierarchy
      const contractsPages = allPages.filter(p => 
        p.page_id === '00400' || p.page_id === '00425' || p.page_id === '00435'
      );
      
      console.log('\n📋 Contracts Section Analysis:');
      contractsPages.forEach(page => {
        console.log(`  ${page.page_id} - ${page.page_name || 'No name'} (parent: ${page.parent_id || 'root'})`);
      });
      
      // Check if we have display_order or similar
      const sample = allPages[0];
      if (sample) {
        console.log('\n🔍 Available fields:', Object.keys(sample));
      }
    }
    
  } catch (error) {
    console.error('Error:', error);
  }
}

checkStructure();
