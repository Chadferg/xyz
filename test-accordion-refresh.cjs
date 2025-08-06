// Test script to check accordion data and force refresh
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function testAccordionRefresh() {
  console.log('=== TESTING ACCORDION DATA AND REFRESH ===');
  
  // Organization IDs
  const orgIds = {
    'Organizations - Shared': '02477804-5d5b-416f-9068-33db504807b9',
    'Organizations - EPCM': '90cd635a-380f-4586-a3b7-a09103b6df94',
    'Organizations - Contractors': '8965e2e0-47b3-47c4-b6a4-1157508430e1',
    'Organizations - Judicial': '02477804-5d5b-416f-9068-33db504807b8',
    'Organizations - All': '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1'
  };
  
  console.log('\n1. Testing API endpoints for each organization...');
  
  for (const [orgName, orgId] of Object.entries(orgIds)) {
    console.log(`\n--- Testing ${orgName} (${orgId}) ---`);
    
    try {
      // Test the API endpoint that the frontend uses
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
      console.log(`✅ API returned ${pages.length} pages`);
      
      // Show sample pages
      if (pages.length > 0) {
        console.log('Sample pages:');
        pages.slice(0, 5).forEach(page => {
          console.log(`  ${page.page_prefix} - ${page.page_name}`);
        });
        
        // Check for contract pages specifically
        const contractPages = pages.filter(p => 
          p.page_prefix === '00400' || p.page_prefix === '00425'
        );
        
        if (contractPages.length > 0) {
          console.log('Contract pages found:');
          contractPages.forEach(page => {
            console.log(`  ${page.page_prefix} - ${page.page_name}`);
          });
        }
      }
      
    } catch (error) {
      console.error(`❌ Error testing ${orgName}:`, error.message);
    }
  }
  
  console.log('\n2. Testing direct database query...');
  
  try {
    // Test direct database query
    const { data: pages, error } = await supabase
      .from('pages')
      .select('page_id, page_prefix, page_name, organization_id')
      .in('page_prefix', ['00400', '00425'])
      .order('page_prefix');
    
    if (error) {
      console.error('❌ Database error:', error);
      return;
    }
    
    console.log('Contract pages in database:');
    pages.forEach(page => {
      const orgName = Object.keys(orgIds).find(key => orgIds[key] === page.organization_id) || 'Unknown';
      console.log(`  ${page.page_prefix} - ${page.page_name} → ${orgName}`);
    });
    
  } catch (error) {
    console.error('❌ Database query error:', error);
  }
  
  console.log('\n3. Testing browser cache refresh...');
  
  try {
    // Try to trigger a cache refresh by calling the refresh endpoint if it exists
    const refreshResponse = await fetch('http://localhost:3060/api/cache/refresh', {
      method: 'POST'
    });
    
    if (refreshResponse.ok) {
      console.log('✅ Cache refresh triggered successfully');
    } else {
      console.log('⚠️ Cache refresh endpoint not available or failed');
    }
    
  } catch (error) {
    console.log('⚠️ Cache refresh not available:', error.message);
  }
  
  console.log('\n=== TEST COMPLETE ===');
  console.log('\nNext steps:');
  console.log('1. Check if the API endpoints return the correct pages for each organization');
  console.log('2. If pages are correct in API but not in UI, clear browser cache');
  console.log('3. If pages are incorrect in API, check server-side caching');
  console.log('4. Restart the server if needed to clear any server-side cache');
}

testAccordionRefresh().catch(console.error);
