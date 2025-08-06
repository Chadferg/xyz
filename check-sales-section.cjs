const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Use the same configuration as the server
const supabaseUrl = process.env.SUPABASE_URL || process.env.REACT_APP_SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_KEY || process.env.REACT_APP_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase configuration. Please check your environment variables.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkSalesSection() {
  console.log('=== CHECKING SALES SECTION (0875) RECORDS ===\n');
  
  try {
    const { data: salesPages, error } = await supabase
      .from('pages')
      .select('*')
      .eq('page_prefix', '00875')
      .order('page_id');
    
    if (error) {
      console.error('Error fetching sales pages:', error);
      return;
    }
    
    console.log(`Found ${salesPages.length} records with prefix '0875':`);
    salesPages.forEach((page, index) => {
      console.log(`${index + 1}. Page ID: ${page.page_id}`);
      console.log(`   Name: ${page.page_name}`);
      console.log(`   Path: ${page.page_path}`);
      console.log(`   Parent ID: ${page.parent_page_id}`);
      console.log(`   Display Name: ${page.display_name}`);
      console.log(`   Display Order: ${page.display_order}`);
      console.log(`   Is Active: ${page.is_active}`);
      console.log(`   Organization ID: ${page.organization_id}`);
      console.log(`   Sector ID: ${page.sector_id}`);
      console.log('---');
    });
    
    // Check parent-child relationships
    console.log('\n=== PARENT-CHILD RELATIONSHIPS ===');
    const pagesWithParents = salesPages.filter(page => page.parent_page_id);
    if (pagesWithParents.length > 0) {
      console.log('Pages with parents:');
      pagesWithParents.forEach(page => {
        const parent = salesPages.find(p => p.page_id === page.parent_page_id);
        console.log(`  ${page.page_name} (${page.page_id}) -> Parent: ${parent ? parent.page_name : 'NOT FOUND'} (${page.parent_page_id})`);
      });
    } else {
      console.log('No parent-child relationships found within 0875 prefix');
    }
    
    // Check for standard links
    console.log('\n=== STANDARD LINKS CHECK ===');
    const standardLinks = salesPages.filter(page => 
      page.page_name === 'All Documents' || 
      page.page_name === 'Email Management' || 
      page.page_name === 'Email Mgmt'
    );
    
    if (standardLinks.length > 0) {
      console.log('Standard links found:');
      standardLinks.forEach(link => {
        console.log(`  ${link.page_name} (${link.page_id}) - Parent: ${link.parent_page_id}`);
      });
    } else {
      console.log('No standard links found for 0875 prefix');
    }
    
    // Check the Developer section (00872) for comparison
    console.log('\n=== DEVELOPER SECTION (00872) FOR COMPARISON ===');
    const { data: devPages, error: devError } = await supabase
      .from('pages')
      .select('*')
      .eq('page_prefix', '00872')
      .order('page_id');
    
    if (devError) {
      console.error('Error fetching developer pages:', devError);
    } else {
      console.log(`Found ${devPages.length} records with prefix '0872':`);
      devPages.forEach((page, index) => {
        console.log(`${index + 1}. Page ID: ${page.page_id}`);
        console.log(`   Name: ${page.page_name}`);
        console.log(`   Path: ${page.page_path}`);
        console.log(`   Parent ID: ${page.parent_page_id}`);
        console.log(`   Display Name: ${page.display_name}`);
        console.log('---');
      });
    }
    
  } catch (e) {
    console.error('Error:', e);
  }
}

checkSalesSection();
