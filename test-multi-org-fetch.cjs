const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function testMultiOrgFetch() {
  console.log('=== TESTING MULTI-ORGANIZATION FETCH (EPCM + SHARED) ===');
  
  const orgIds = {
    'Organizations - Shared': '02477804-5d5b-416f-9068-33db504807b9',
    'Organizations - EPCM': '90cd635a-380f-4586-a3b7-a09103b6df94'
  };
  
  console.log('\n1. Testing individual organization fetches...');
  
  let allPages = [];
  
  for (const [orgName, orgId] of Object.entries(orgIds)) {
    console.log(`\n--- Fetching ${orgName} ---`);
    
    try {
      const response = await fetch(`http://localhost:3060/api/organizations/${orgId}/pages`);
      
      if (!response.ok) {
        console.error(`❌ API Error: ${response.status} ${response.statusText}`);
        continue;
      }
      
      const data = await response.json();
      
      if (!data.success) {
        console.error(`❌ API returned error: ${data.message}`);
        continue;
      }
      
      const pages = data.pages || [];
      console.log(`✅ ${orgName}: ${pages.length} pages`);
      
      // Add organization info to each page for tracking
      const pagesWithOrg = pages.map(page => ({
        ...page,
        source_org: orgName
      }));
      
      allPages = allPages.concat(pagesWithOrg);
      
      // Show contract pages specifically
      const contractPages = pages.filter(p => 
        p.page_prefix === '00400' || p.page_prefix === '00425'
      );
      
      if (contractPages.length > 0) {
        console.log(`🔍 Contract pages in ${orgName}:`);
        contractPages.forEach(page => {
          console.log(`  ${page.page_prefix} - ${page.page_name}`);
        });
      } else {
        console.log(`🔍 No contract pages in ${orgName}`);
      }
      
    } catch (error) {
      console.error(`❌ Error fetching ${orgName}:`, error.message);
    }
  }
  
  console.log(`\n2. Combined results: ${allPages.length} total pages`);
  
  // Check for contract pages in combined results
  const allContractPages = allPages.filter(p => 
    p.page_prefix === '00400' || p.page_prefix === '00425'
  );
  
  console.log(`\n3. Contract pages in combined EPCM + Shared:`);
  if (allContractPages.length > 0) {
    allContractPages.forEach(page => {
      console.log(`  ${page.page_prefix} - ${page.page_name} (from ${page.source_org})`);
    });
  } else {
    console.log('  ❌ No contract pages found in combined results');
  }
  
  console.log('\n4. Testing direct database query for EPCM + Shared pages...');
  
  try {
    const { data: dbPages, error } = await supabase
      .from('pages')
      .select('page_id, page_prefix, page_name, organization_id')
      .in('organization_id', Object.values(orgIds))
      .order('page_prefix');
    
    if (error) {
      console.error('❌ Database error:', error);
      return;
    }
    
    console.log(`✅ Database query returned ${dbPages.length} pages for EPCM + Shared`);
    
    // Check contract pages in database
    const dbContractPages = dbPages.filter(p => 
      p.page_prefix === '00400' || p.page_prefix === '00425'
    );
    
    console.log('\nContract pages in database (EPCM + Shared):');
    dbContractPages.forEach(page => {
      const orgName = Object.keys(orgIds).find(key => orgIds[key] === page.organization_id) || 'Unknown';
      console.log(`  ${page.page_prefix} - ${page.page_name} → ${orgName}`);
    });
    
  } catch (error) {
    console.error('❌ Database query error:', error);
  }
  
  console.log('\n=== MULTI-ORG TEST COMPLETE ===');
  console.log('\nConclusion:');
  console.log('- If default org should be EPCM + Shared, the accordion should show pages from both');
  console.log('- Contract pages should appear because they are in EPCM organization');
  console.log('- The UI might need to be modified to fetch from multiple organizations');
}

testMultiOrgFetch().catch(console.error);
