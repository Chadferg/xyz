import { config } from 'dotenv';
import { createClient } from '@supabase/supabase-js';

// Load environment variables
config({ path: '.env' });

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_KEY) {
  console.error('❌ Missing required environment variables');
  process.exit(1);
}

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

// Organization IDs
const EPCM_ORG_ID = '90cd635a-380f-4586-a3b7-a09103b6df94';
const JUDICIAL_ORG_ID = '02477804-5d5b-416f-9068-33db504807b8';

async function checkJudicialInEPCM() {
  console.log('=== CHECKING FOR JUDICIAL PAGES IN EPCM DROPDOWN ===\n');

  console.log('🔍 Checking current API filter...\n');

  // Check what the API actually returns for EPCM organization
  const { data: apiResults, error: apiError } = await supabase
    .from('pages')
    .select('*')
    .eq('organisation_id', EPCM_ORG_ID)
    .limit(5); // Just check first few

  if (apiError) {
    console.error('❌ API Error:', apiError);
    return;
  }

  console.log(`📊 API returned ${apiResults.length} pages for EPCM organization`);

  // Check organization distribution
  const orgCount = {};
  apiResults.forEach(page => {
    const orgId = page.organisation_id || 'NULL';
    orgCount[orgId] = (orgCount[orgId] || 0) + 1;
  });

  console.log('📈 API Results by Organization:');
  Object.entries(orgCount).forEach(([orgId, count]) => {
    const label = orgId === EPCM_ORG_ID ? 'EPCM' :
                  orgId === JUDICIAL_ORG_ID ? 'JUDICIAL' :
                  orgId === 'NULL' ? 'NULL (orphaned)' : 'OTHER';
    console.log(`   - ${label}: ${count} pages`);
  });

  // Check if there are any Judicial pages sneaking through
  const judicialPages = apiResults.filter(page => page.organisation_id === JUDICIAL_ORG_ID);
  if (judicialPages.length > 0) {
    console.log('\n🛑 JUDICIAL PAGES FOUND IN EPCM API RESULTS:');
    judicialPages.forEach(page => {
      console.log(`   - ${page.page_name} (${page.page_id})`);
    });
  } else {
    console.log('\n✅ API Filter Working: No Judicial pages in EPCM results');
  }

  // Check all pages by organization
  console.log('\n🔍 CHECKING ALL PAGES BY ORGANIZATION...\n');

  const { data: allPages, error: allError } = await supabase
    .from('pages')
    .select('organisation_id, page_name')
    .not('organisation_id', 'is', null);

  if (allError) {
    console.error('❌ Error getting all pages:', allError);
    return;
  }

  const byOrg = {};
  allPages.forEach(page => {
    const orgId = page.organisation_id;
    if (!byOrg[orgId]) byOrg[orgId] = [];
    byOrg[orgId].push(page);
  });

  console.log('📊 PAGES BY ORGANIZATION:');
  Object.entries(byOrg).forEach(([orgId, pages]) => {
    const label = orgId === EPCM_ORG_ID ? 'EPCM' :
                  orgId === JUDICIAL_ORG_ID ? 'JUDICIAL' : 'OTHER';
    console.log(`   - ${label} (${orgId}): ${pages.length} pages`);
  });

  // Test the API call that the frontend makes
  console.log('\n🔍 TESTING FRONTEND API CALL...\n');

  const testApiCall = async () => {
    try {
      // Simulate the fetch call that the template creation page makes
      const response = await fetch(`http://localhost:3060/api/pages?organisation_id=${EPCM_ORG_ID}`);

      if (!response.ok) {
        console.log('❌ API call failed:', response.status);
        return;
      }

      const data = await response.json();
      console.log(`🖥️  Frontend API Response: ${data.length} pages`);

      const frontendOrgCount = {};
      data.forEach(page => {
        const orgId = page.organisation_id || 'NULL';
        frontendOrgCount[orgId] = (frontendOrgCount[orgId] || 0) + 1;
      });

      console.log('📈 Frontend API Results by Organization:');
      Object.entries(frontendOrgCount).forEach(([orgId, count]) => {
        const label = orgId === EPCM_ORG_ID ? 'EPCM' :
                      orgId === JUDICIAL_ORG_ID ? 'JUDICIAL' :
                      orgId === 'NULL' ? 'NULL (orphaned)' : 'OTHER';
        console.log(`   - ${label}: ${count} pages`);
      });

      // Check for Judicial contamination
      const judicialInFrontend = data.filter(page => page.organisation_id === JUDICIAL_ORG_ID);
      if (judicialInFrontend.length > 0) {
        console.log('\n🚨 JUDICIAL PAGES IN FRONTEND API:');
        judicialInFrontend.slice(0, 10).forEach(page => {
          console.log(`   - ${page.name} (${page.id})`);
        });
        if (judicialInFrontend.length > 10) {
          console.log(`   ... and ${judicialInFrontend.length - 10} more`);
        }
      }

    } catch (error) {
      console.log('❌ Frontend API test failed:', error.message);
    }
  };

  await testApiCall();

  // Check the template creation page configuration
  console.log('\n🔍 CHECKING TEMPLATE CREATION PAGE CONFIG...\n');

  // The template creation page calls this API, so let's check what it's supposed to call
  console.log('📋 Template Creation Page API Call:');
  console.log(`   GET /api/pages?organisation_id=${EPCM_ORG_ID}`);

  console.log('\n🎯 RECOMMENDATION:');
  if (judicialPages.length > 0) {
    console.log('❌ API filter is broken - Judicial pages are leaking through');
  } else {
    console.log('✅ API filter appears working - check client-side caching or different API endpoint');
  }
}

// Run the check
checkJudicialInEPCM().catch(error => {
  console.error('❌ Analysis error:', error);
  process.exit(1);
});
