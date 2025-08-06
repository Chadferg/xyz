const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function fixPageOrganizationAssignments() {
  console.log('=== FIXING PAGE ORGANIZATION ASSIGNMENTS ===');
  
  // Organization mapping with correct IDs based on documentation
  const orgMap = {
    'Organizations - Shared': '02477804-5d5b-416f-9068-33db504807b9',    // Global: 00000-00199
    'Organizations - EPCM': '90cd635a-380f-4586-a3b7-a09103b6df94',      // EPCM: 00200-09999
    'Organizations - Contractors': '8965e2e0-47b3-47c4-b6a4-1157508430e1', // Contractor: 20000-29999
    'Organizations - Judicial': '02477804-5d5b-416f-9068-33db504807b8',   // Judicial: 30000-39999
    'Organizations - All': '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1'        // EPC/Other: 10000-19999 + others
  };
  
  console.log('\n1. Fetching all pages...');
  const { data: pages, error: pageError } = await supabase
    .from('pages')
    .select('page_id, page_prefix, page_name, organization_id')
    .order('page_prefix');
  
  if (pageError) {
    console.error('Error fetching pages:', pageError);
    return;
  }
  
  console.log(`Found ${pages.length} pages to check`);
  
  // Correct organization assignment based on documentation ranges
  const updates = [];
  let stats = {
    'Organizations - Shared': 0,
    'Organizations - EPCM': 0, 
    'Organizations - Contractors': 0,
    'Organizations - Judicial': 0,
    'Organizations - All': 0
  };
  
  pages.forEach(page => {
    const prefix = parseInt(page.page_prefix);
    let targetOrg;
    
    // Based on documentation ranges
    if (prefix >= 0 && prefix <= 199) {
      targetOrg = 'Organizations - Shared';        // Global: 00000-00199
    } else if (prefix >= 200 && prefix <= 9999) {
      targetOrg = 'Organizations - EPCM';          // EPCM: 00200-09999
    } else if (prefix >= 10000 && prefix <= 19999) {
      targetOrg = 'Organizations - All';           // EPC: 10000-19999 (future)
    } else if (prefix >= 20000 && prefix <= 29999) {
      targetOrg = 'Organizations - Contractors';   // Contractor: 20000-29999
    } else if (prefix >= 30000 && prefix <= 39999) {
      targetOrg = 'Organizations - Judicial';      // Judicial: 30000-39999
    } else {
      targetOrg = 'Organizations - All';           // Other ranges
    }
    
    const targetOrgId = orgMap[targetOrg];
    
    // Only update if the organization is different
    if (page.organization_id !== targetOrgId) {
      updates.push({
        page_id: page.page_id,
        page_prefix: page.page_prefix,
        page_name: page.page_name,
        current_org: page.organization_id,
        target_org: targetOrgId,
        target_org_name: targetOrg
      });
    }
    
    stats[targetOrg]++;
  });
  
  console.log('\n2. Correct distribution based on documentation:');
  Object.entries(stats).forEach(([orgName, count]) => {
    console.log(`  ${orgName}: ${count} pages`);
  });
  
  console.log(`\n3. Pages requiring updates: ${updates.length}`);
  
  if (updates.length === 0) {
    console.log('All pages are already correctly assigned!');
    return;
  }
  
  // Show all updates
  console.log('\nPages to be updated:');
  updates.forEach(update => {
    console.log(`  ${update.page_prefix} ${update.page_name} → ${update.target_org_name}`);
  });
  
  // Perform the updates
  console.log('\n4. Executing updates...');
  let successCount = 0;
  let errorCount = 0;
  
  for (const update of updates) {
    const { error } = await supabase
      .from('pages')
      .update({ organization_id: update.target_org })
      .eq('page_id', update.page_id);
    
    if (error) {
      console.error(`Error updating ${update.page_prefix}: ${error.message}`);
      errorCount++;
    } else {
      successCount++;
    }
  }
  
  console.log(`\n✅ Updates completed: ${successCount} successful, ${errorCount} errors`);
  
  // Verify the redistribution
  console.log('\n5. Verifying redistribution...');
  const { data: verifyPages, error: verifyError } = await supabase
    .from('pages')
    .select('organization_id')
    .order('organization_id');
    
  if (!verifyError) {
    const finalDistribution = {};
    verifyPages.forEach(page => {
      const orgId = page.organization_id;
      finalDistribution[orgId] = (finalDistribution[orgId] || 0) + 1;
    });
    
    console.log('Final distribution by organization ID:');
    Object.entries(finalDistribution).forEach(([orgId, count]) => {
      const orgName = Object.keys(orgMap).find(key => orgMap[key] === orgId) || 'Unknown';
      console.log(`  ${orgName} (${orgId}): ${count} pages`);
    });
  }
}

fixPageOrganizationAssignments().catch(console.error);
