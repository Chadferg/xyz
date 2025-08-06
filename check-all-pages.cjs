const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

async function checkAllPages() {
  console.log('Checking all pages in the database...');
  
  try {
    const { data, error } = await supabase
      .from('pages')
      .select('page_id, page_prefix, page_name, page_slug, sector_name, organisation_name')
      .order('page_prefix');
    
    if (error) {
      console.log('Error:', error.message);
      return;
    }

    console.log(`Found ${data.length} pages:`);
    console.log('\n| Prefix | Name | Sector | Organization |');
    console.log('|--------|------|--------|--------------|');
    
    data.forEach(page => {
      const prefix = page.page_prefix || 'N/A';
      const name = page.page_name || 'N/A';
      const sector = page.sector_name || 'N/A';
      const org = page.organisation_name || 'N/A';
      console.log(`| ${prefix} | ${name} | ${sector} | ${org} |`);
    });
    
    // Group by sector
    console.log('\n\nPages grouped by sector:');
    const bySector = {};
    data.forEach(page => {
      const sector = page.sector_name || 'No Sector';
      if (!bySector[sector]) bySector[sector] = [];
      bySector[sector].push(page);
    });
    
    Object.keys(bySector).forEach(sector => {
      console.log(`\n${sector}: ${bySector[sector].length} pages`);
      bySector[sector].forEach(page => {
        console.log(`  - ${page.page_prefix}: ${page.page_name}`);
      });
    });

    // Look for the specific pages mentioned
    console.log('\n\nLooking for specific pages mentioned:');
    const targetPages = ['Environmental', 'Ethics', 'Finance', 'Governance', 'Health', 'Human Resources', 'Local content', 'Logistics', 'Legal', 'Operations', 'Other parties', 'Procurement', 'Project controls', 'Information Technology', 'Inspection', 'Public relations', 'Quality Assurance', 'Quality Control', 'Safety', 'Security', 'Landscaping'];
    
    targetPages.forEach(target => {
      const found = data.find(page => page.page_name && page.page_name.toLowerCase().includes(target.toLowerCase()));
      if (found) {
        console.log(`✅ ${target}: Found as "${found.page_name}" (${found.page_prefix})`);
      } else {
        console.log(`❌ ${target}: Not found`);
      }
    });

    // Group by organization
    console.log('\n\nPages grouped by organization:');
    const byOrg = {};
    data.forEach(page => {
      const org = page.organisation_name || 'No Organization';
      if (!byOrg[org]) byOrg[org] = [];
      byOrg[org].push(page);
    });
    
    Object.keys(byOrg).forEach(org => {
      console.log(`\n${org}: ${byOrg[org].length} pages`);
      byOrg[org].slice(0, 5).forEach(page => { // Show first 5 pages
        console.log(`  - ${page.page_prefix}: ${page.page_name}`);
      });
      if (byOrg[org].length > 5) {
        console.log(`  ... and ${byOrg[org].length - 5} more`);
      }
    });
    
  } catch (e) {
    console.log('Error checking pages:', e.message);
  }
}

checkAllPages();
