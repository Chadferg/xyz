const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

async function diagnoseMissingMainLinks() {
  console.log('=== DIAGNOSING MISSING MAIN PAGE LINKS ===\n');

  try {
    // Get all main sections
    const { data: mainSections, error: mainError } = await supabase
      .from('pages')
      .select('*')
      .is('parent_page_id', null)
      .like('page_prefix', '_____')
      .not('page_prefix', 'in', '(00200,03010)')
      .eq('is_active', true)
      .order('page_prefix');

    if (mainError) {
      console.error('Error fetching main sections:', mainError);
      return;
    }

    console.log(`📊 Found ${mainSections.length} main sections\n`);

    // Check each section for its main page link
    const results = {
      working: [],
      missing: [],
      orgIssues: [],
      sectorIssues: []
    };

    for (const section of mainSections) {
      console.log(`🔍 Checking: ${section.page_prefix} - ${section.page_name}`);
      console.log(`   Organization: ${section.organisation_name} (${section.organization_id})`);
      console.log(`   Sector: ${section.sector_name || 'N/A'} (${section.sector_id})`);

      // Check if main page link exists
      const { data: mainLink, error: linkError } = await supabase
        .from('pages')
        .select('*')
        .eq('parent_page_id', section.page_id)
        .eq('page_prefix', section.page_prefix);

      if (linkError) {
        console.error(`   ❌ Error checking main link:`, linkError);
        continue;
      }

      if (mainLink && mainLink.length > 0) {
        console.log(`   ✅ Main page link EXISTS`);
        console.log(`      Link org: ${mainLink[0].organisation_name} (${mainLink[0].organization_id})`);
        console.log(`      Link sector: ${mainLink[0].sector_name || 'N/A'} (${mainLink[0].sector_id})`);
        
        // Check if organization/sector matches
        if (mainLink[0].organization_id !== section.organization_id) {
          console.log(`   ⚠️  ORGANIZATION MISMATCH!`);
          results.orgIssues.push({
            section: section.page_prefix,
            name: section.page_name,
            mainOrg: section.organization_id,
            linkOrg: mainLink[0].organization_id
          });
        } else if (mainLink[0].sector_id !== section.sector_id) {
          console.log(`   ⚠️  SECTOR MISMATCH!`);
          results.sectorIssues.push({
            section: section.page_prefix,
            name: section.page_name,
            mainSector: section.sector_id,
            linkSector: mainLink[0].sector_id
          });
        } else {
          results.working.push({
            section: section.page_prefix,
            name: section.page_name,
            org: section.organisation_name
          });
        }
      } else {
        console.log(`   ❌ Main page link MISSING`);
        results.missing.push({
          section: section.page_prefix,
          name: section.page_name,
          org: section.organisation_name,
          orgId: section.organization_id,
          sectorId: section.sector_id
        });
      }
      console.log('');
    }

    // Summary report
    console.log('=== DIAGNOSTIC SUMMARY ===\n');
    
    console.log(`✅ WORKING SECTIONS (${results.working.length}):`);
    results.working.forEach(item => {
      console.log(`   ${item.section} - ${item.name} (${item.org})`);
    });
    console.log('');

    console.log(`❌ MISSING MAIN LINKS (${results.missing.length}):`);
    results.missing.forEach(item => {
      console.log(`   ${item.section} - ${item.name} (${item.org})`);
      console.log(`      Org ID: ${item.orgId}, Sector ID: ${item.sectorId}`);
    });
    console.log('');

    console.log(`⚠️  ORGANIZATION MISMATCHES (${results.orgIssues.length}):`);
    results.orgIssues.forEach(item => {
      console.log(`   ${item.section} - ${item.name}`);
      console.log(`      Main: ${item.mainOrg}, Link: ${item.linkOrg}`);
    });
    console.log('');

    console.log(`⚠️  SECTOR MISMATCHES (${results.sectorIssues.length}):`);
    results.sectorIssues.forEach(item => {
      console.log(`   ${item.section} - ${item.name}`);
      console.log(`      Main: ${item.mainSector}, Link: ${item.linkSector}`);
    });
    console.log('');

    // Specific checks for mentioned sections
    console.log('=== SPECIFIC SECTION ANALYSIS ===\n');
    
    const specificSections = ['00875', '00102']; // Sales, Admin
    for (const prefix of specificSections) {
      const section = mainSections.find(s => s.page_prefix === prefix);
      if (section) {
        console.log(`🔍 ${prefix} - ${section.page_name}:`);
        console.log(`   Organization: ${section.organisation_name}`);
        console.log(`   Sector: ${section.sector_name || 'N/A'}`);
        console.log(`   Active: ${section.is_active}`);
        
        const missing = results.missing.find(m => m.section === prefix);
        const working = results.working.find(w => w.section === prefix);
        const orgIssue = results.orgIssues.find(o => o.section === prefix);
        const sectorIssue = results.sectorIssues.find(s => s.section === prefix);
        
        if (missing) console.log(`   Status: ❌ MISSING MAIN LINK`);
        else if (working) console.log(`   Status: ✅ WORKING`);
        else if (orgIssue) console.log(`   Status: ⚠️  ORG MISMATCH`);
        else if (sectorIssue) console.log(`   Status: ⚠️  SECTOR MISMATCH`);
        else console.log(`   Status: ❓ UNKNOWN`);
      } else {
        console.log(`🔍 ${prefix}: NOT FOUND in main sections`);
      }
      console.log('');
    }

    // Recommendations
    console.log('=== RECOMMENDATIONS ===\n');
    
    if (results.missing.length > 0) {
      console.log('🔧 MISSING LINKS: Re-run the comprehensive fix script');
      console.log('   Some sections may have been skipped due to filtering conditions');
    }
    
    if (results.orgIssues.length > 0) {
      console.log('🔧 ORG MISMATCHES: Update organization IDs to match parent sections');
    }
    
    if (results.sectorIssues.length > 0) {
      console.log('🔧 SECTOR MISMATCHES: Update sector IDs to match parent sections');
    }

  } catch (error) {
    console.error('Diagnostic error:', error);
  }
}

diagnoseMissingMainLinks().catch(console.error);
