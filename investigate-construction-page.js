/**
 * SYSTEMATIC INVESTIGATION: Construction Page Analysis
 *
 * Target: page_id = 85b85915-0e16-4a28-9dcc-5c39c6190672
 *
 * Investigation Steps:
 * 1. Check if page exists in system
 * 2. Verify page data (page_prefix, page_name, organization)
 * 3. Test against filter logic
 * 4. Determine why it's excluded from API response
 * 5. Fix filtering if necessary
 */

const CONSTRUCTION_PAGE_ID = '85b85915-0e16-4a28-9dcc-5c39c6190672';

async function investigateConstructionPage() {
  console.log('🔍 CONSTRUCTIVE CONSTRUCTION PAGE INVESTIGATION');
  console.log('=' .repeat(50));
  console.log('Target page_id:', CONSTRUCTION_PAGE_ID);
  console.log('');

  try {
    // Step 1: Check all pages API endpoint
    console.log('Step 1: Checking /api/pages endpoint...');
    const pagesRes = await fetch('http://localhost:3060/api/pages');
    const pagesData = await pagesRes.json();

    const targetPage = pagesData.find(page => page.page_id === CONSTRUCTION_PAGE_ID);

    if (targetPage) {
      console.log('✅ CONSTRUCTION PAGE FOUND IN /api/pages');
      console.log('Page details:');
      console.log('  - page_prefix:', targetPage.page_prefix);
      console.log('  - page_name:', targetPage.page_name);
      console.log('  - organisation_id:', targetPage.organisation_id?.substring(0, 8) + '...');
      console.log('  - organisation_ids:', JSON.stringify(targetPage.organisation_ids));
      console.log('');

      // Step 2: Check against current disciplines
      console.log('Step 2: Checking against disciplines filtering...');
      const disciplinesRes = await fetch('http://localhost:3060/api/disciplines');
      const disciplinesData = await disciplinesRes.json();

      const disciplinesPage = disciplinesData.find(discipline => discipline.page_id === CONSTRUCTION_PAGE_ID);

      if (disciplinesPage) {
        console.log('✅ CONSTRUCTION PAGE FOUND IN /api/disciplines');
        console.log('Page is properly included in disciplines!');
      } else {
        console.log('❌ CONSTRUCTION PAGE NOT FOUND IN /api/disciplines');

        // Step 3: Debug filtering logic
        console.log('Step 3: Debugging filter logic...');

        // Check organization filter
        const epcmOrgId = '90cd635a-380f-4586-a3b7-a09103b6df94';
        const orgMatches = targetPage.organisation_id === epcmOrgId ||
                          targetPage.organisation_ids?.includes(epcmOrgId);
        console.log('👍 Organization filter pass:', orgMatches);
        console.log('  - EPCM org_id:', epcmOrgId.substring(0, 8) + '...');
        console.log('  - Page org_id:', targetPage.organisation_id?.substring(0, 8) + '...');
        console.log('  - Array match:', targetPage.organisation_ids?.includes(epcmOrgId));

        // Check system page filter
        const pageNumber = targetPage.page_prefix || targetPage.page_number;
        const systemPages = ['00200', '00300', '03010'];
        const isFilteredPage = systemPages.includes(pageNumber) ||
                              pageNumber?.startsWith('E') ||
                              pageNumber?.startsWith('D');
        console.log('👍 System page filter pass:', !isFilteredPage);
        console.log('  - page_number/page_prefix:', pageNumber);
        console.log('  - in filtered list:', systemPages.includes(pageNumber));
        console.log('  - starts with E:', pageNumber?.startsWith('E'));
        console.log('  - starts with D:', pageNumber?.startsWith('D'));

        console.log('');
        console.log('🔧 REMEDIATION RECOMMENDATIONS:');

        if (!orgMatches) {
          console.log('• Fix: Update organization assignment to include EPCM');
          console.log('• Fix: Ensure organisation_id or organisation_ids contains EPCM');
        }

        if (isFilteredPage) {
          console.log('• Fix: Remove from system page filters OR update page_prefix');
          console.log('• Current filters:', systemPages.join(', '));
        }

        if (orgMatches && !isFilteredPage) {
          console.log('• Issue: Mystery posession - consult server logs for cache issues');
        }
      }
    } else {
      console.log('❌ CONSTRUCTION PAGE NOT FOUND IN /api/pages');
      console.log('Page may be:');
      console.log('• Inactive/deleted');
      console.log('• In different table');
      console.log('• Data corrupted');
    }

  } catch (error) {
    console.error('❌ INVESTIGATION ERROR:', error.message);
  }
}

// Run investigation
investigateConstructionPage();
