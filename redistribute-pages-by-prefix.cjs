const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function redistributePagesByPrefix() {
  console.log('=== REDISTRIBUTING PAGES BY PREFIX RANGES ===');
  
  // Organization mapping with correct IDs
  const orgMap = {
    'Organizations - Shared': '02477804-5d5b-416f-9068-33db504807b9',
    'Organizations - EPCM': '90cd635a-380f-4586-a3b7-a09103b6df94', 
    'Organizations - Contractors': '8965e2e0-47b3-47c4-b6a4-1157508430e1',
    'Organizations - Judicial': '02477804-5d5b-416f-9068-33db504807b8',
    'Organizations - All': '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1'
  };
  
  // Get all pages
  console.log('\n1. Fetching all pages...');
  const { data: pages, error: pageError } = await supabase
    .from('pages')
    .select('page_id, page_prefix, page_name, organization_id')
    .order('page_prefix');
  
  if (pageError) {
    console.error('Error fetching pages:', pageError);
    return;
  }
  
  console.log(`Found ${pages.length} pages to redistribute`);
  
  // Group pages by their target organization based on prefix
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
    
    if (prefix >= 1 && prefix <= 199) {
      targetOrg = 'Organizations - Shared';
    } else if (prefix >= 200 && prefix <= 299) {
      targetOrg = 'Organizations - EPCM';
    } else if (prefix >= 300 && prefix <= 399) {
      targetOrg = 'Organizations - Contractors';
    } else if (prefix >= 400 && prefix <= 499) {
      targetOrg = 'Organizations - Judicial';
    } else {
      targetOrg = 'Organizations - All';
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
  
  console.log('\n2. Proposed distribution:');
  Object.entries(stats).forEach(([orgName, count]) => {
    console.log(`  ${orgName}: ${count} pages`);
  });
  
  console.log(`\n3. Pages requiring updates: ${updates.length}`);
  
  if (updates.length === 0) {
    console.log('All pages are already correctly assigned!');
    return;
  }
  
  // Show sample of updates
  console.log('\nSample updates:');
  updates.slice(0, 10).forEach(update => {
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

redistributePagesByPrefix().catch(console.error);
