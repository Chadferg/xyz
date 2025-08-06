/**
 * Debug Accordion Build: Why wasn't it built correctly?
 * 
 * This script investigates the actual data flow and identifies
 * why the Directors section wasn't displaying correctly.
 */

console.log('🔍 DEBUG: Why Accordion Wasn\'t Built Correctly');
console.log('==============================================');

// Simulate the actual data loading process from the accordion component
const debugAccordionBuild = async () => {
  console.log('\n📊 INVESTIGATING DATA FLOW ISSUES');
  console.log('=================================');

  // Step 1: Check if Directors section exists in accordion_sections
  console.log('\n1️⃣ CHECKING ACCORDION_SECTIONS TABLE');
  console.log('------------------------------------');
  console.log('Query needed:');
  console.log(`SELECT section_key, title, display_order, sector, is_active 
FROM accordion_sections 
WHERE section_key LIKE '%00876%' OR title LIKE '%Director%'`);

  // Step 2: Check if Directors pages exist in pages table
  console.log('\n2️⃣ CHECKING PAGES TABLE');
  console.log('-----------------------');
  console.log('Query needed:');
  console.log(`SELECT page_id, page_name, page_prefix, parent_page_id, display_order, organisation_name, sector
FROM pages 
WHERE page_prefix LIKE '008%' OR parent_page_id = '3b4cbf24-7909-4fcf-bac0-239c76427174'
ORDER BY display_order`);

  // Step 3: Check organization filtering
  console.log('\n3️⃣ CHECKING ORGANIZATION FILTERING');
  console.log('----------------------------------');
  console.log('Current organization filtering logic:');
  console.log('- Maps organization names to database format');
  console.log('- Filters pages by organization_name');
  console.log('- May exclude pages if organization doesn\'t match');

  // Step 4: Check sector filtering
  console.log('\n4️⃣ CHECKING SECTOR FILTERING');
  console.log('----------------------------');
  console.log('Current sector filtering logic:');
  console.log('- Filters sections by sector (global, epcm, etc.)');
  console.log('- May exclude sections if sector doesn\'t match');

  // Step 5: Check page-section association
  console.log('\n5️⃣ CHECKING PAGE-SECTION ASSOCIATION');
  console.log('-----------------------------------');
  console.log('Current association logic:');
  console.log('- Maps section_key to page_prefix');
  console.log('- Uses recursive hierarchy traversal');
  console.log('- May miss pages if prefix mapping is wrong');

  // Common issues that could prevent correct build:
  console.log('\n🚨 POTENTIAL ISSUES IDENTIFIED');
  console.log('==============================');

  console.log('\n❌ ISSUE 1: ORGANIZATION FILTERING');
  console.log('   - Directors pages might have wrong organization_name');
  console.log('   - Organization mapping might be incorrect');
  console.log('   - Pages might be filtered out by organization filter');

  console.log('\n❌ ISSUE 2: SECTOR FILTERING');
  console.log('   - Directors section might have wrong sector');
  console.log('   - Sector filter might exclude the section');

  console.log('\n❌ ISSUE 3: PAGE-SECTION MAPPING');
  console.log('   - Directors pages might have wrong page_prefix');
  console.log('   - Section_key to page_prefix mapping might be incorrect');
  console.log('   - Recursive hierarchy might not find all pages');

  console.log('\n❌ ISSUE 4: DATA INCONSISTENCY');
  console.log('   - Directors section might be inactive (is_active = false)');
  console.log('   - Pages might be missing required fields');
  console.log('   - Parent_page_id references might be invalid');

  // Debug queries to run:
  console.log('\n🔍 DEBUG QUERIES TO RUN');
  console.log('========================');

  console.log('\nQuery 1: Check Directors section existence');
  console.log(`SELECT * FROM accordion_sections 
WHERE section_key = 'accordion-button-00876' 
   OR title LIKE '%Directors%'`);

  console.log('\nQuery 2: Check Directors pages');
  console.log(`SELECT page_id, page_name, page_prefix, parent_page_id, display_order, organisation_name, sector, is_active
FROM pages 
WHERE page_prefix IN ('00880', '00882', '00883', '00884', '00885', '00886', '00888', '00889', '00890', '00895')
   OR parent_page_id = '3b4cbf24-7909-4fcf-bac0-239c76427174'
ORDER BY display_order`);

  console.log('\nQuery 3: Check organization mapping');
  console.log(`SELECT DISTINCT organisation_name FROM pages 
WHERE page_prefix LIKE '008%'`);

  console.log('\nQuery 4: Check sector mapping');
  console.log(`SELECT DISTINCT sector FROM pages 
WHERE page_prefix LIKE '008%'`);

  console.log('\nQuery 5: Check section existence');
  console.log(`SELECT * FROM accordion_sections 
WHERE section_key LIKE '%00876%'`);

  // Simulate the actual filtering process
  console.log('\n🔧 SIMULATING FILTERING PROCESS');
  console.log('===============================');

  const simulateFiltering = () => {
    // Mock data to simulate potential issues
    const mockSections = [
      {
        section_key: 'accordion-button-00876',
        title: 'Directors',
        display_order: 876,
        sector: 'epcm',
        is_active: true
      }
    ];

    const mockPages = [
      { page_id: '00880', page_prefix: '00880', page_name: 'Board of Directors', parent_page_id: '3b4cbf24-7909-4fcf-bac0-239c76427174', display_order: 1, organisation_name: 'Organisations - EPCM', sector: 'epcm' },
      { page_id: '00882', page_prefix: '00882', page_name: 'Director Construction', parent_page_id: '3b4cbf24-7909-4fcf-bac0-239c76427174', display_order: 2, organisation_name: 'Organisations - EPCM', sector: 'epcm' },
      { page_id: '00883', page_prefix: '00883', page_name: 'Director Contracts', parent_page_id: '3b4cbf24-7909-4fcf-bac0-239c76427174', display_order: 3, organisation_name: 'Organisations - EPCM', sector: 'epcm' },
      { page_id: '00884', page_prefix: '00884', page_name: 'Director Engineering', parent_page_id: '3b4cbf24-7909-4fcf-bac0-239c76427174', display_order: 4, organisation_name: 'Organisations - EPCM', sector: 'epcm' },
      { page_id: '00889', page_prefix: '00889', page_name: 'Director Finance', parent_page_id: '3b4cbf24-7909-4fcf-bac0-239c76427174', display_order: 5, organisation_name: 'Organisations - EPCM', sector: 'epcm' },
      { page_id: '00885', page_prefix: '00885', page_name: 'Director HSE', parent_page_id: '3b4cbf24-7909-4fcf-bac0-239c76427174', display_order: 6, organisation_name: 'Organisations - EPCM', sector: 'epcm' },
      { page_id: '00886', page_prefix: '00886', page_name: 'Director Logistics', parent_page_id: '3b4cbf24-7909-4fcf-bac0-239c76427174', display_order: 7, organisation_name: 'Organisations - EPCM', sector: 'epcm' },
      { page_id: '00888', page_prefix: '00888', page_name: 'Director Procurement', parent_page_id: '3b4cbf24-7909-4fcf-bac0-239c76427174', display_order: 8, organisation_name: 'Organisations - EPCM', sector: 'epcm' },
      { page_id: '00890', page_prefix: '00890', page_name: 'Director Projects', parent_page_id: '3b4cbf24-7909-4fcf-bac0-239c76427174', display_order: 9, organisation_name: 'Organisations - EPCM', sector: 'epcm' },
      { page_id: '00895', page_prefix: '00895', page_name: 'Director Project', parent_page_id: '3b4cbf24-7909-4fcf-bac0-239c76427174', display_order: 10, organisation_name: 'Organisations - EPCM', sector: 'epcm' }
    ];

    console.log('\n📋 SIMULATION RESULTS');
    console.log('=====================');

    // Test organization filtering
    const currentOrg = 'EPCM';
    const dbOrgName = 'Organisations - EPCM';
    const filteredPages = mockPages.filter(page => 
      page.organisation_name === dbOrgName || 
      page.organisation_name === currentOrg
    );
    console.log(`Pages after org filter: ${filteredPages.length} (should be 10)`);

    // Test sector filtering
    const currentSector = 'epcm';
    const filteredBySector = mockPages.filter(page => page.sector === currentSector);
    console.log(`Pages after sector filter: ${filteredBySector.length} (should be 10)`);

    // Test page-section association
    const sectionPrefix = '00876';
    const sectionPages = filteredPages.filter(page => 
      page.page_prefix.startsWith('008') || 
      page.parent_page_id === '3b4cbf24-7909-4fcf-bac0-239c76427174'
    );
    console.log(`Pages associated with section: ${sectionPages.length} (should be 10)`);

    return {
      sectionExists: mockSections.length > 0,
      pagesFound: sectionPages.length,
      organizationMatch: filteredPages.length === 10,
      sectorMatch: filteredBySector.length === 10,
      associationCorrect: sectionPages.length === 10
    };
  };

  const results = simulateFiltering();
  
  console.log('\n🎯 SIMULATION SUMMARY');
  console.log('=====================');
  console.log(`Section exists: ${results.sectionExists}`);
  console.log(`Pages found: ${results.pagesFound}`);
  console.log(`Organization match: ${results.organizationMatch}`);
  console.log(`Sector match: ${results.sectorMatch}`);
  console.log(`Association correct: ${results.associationCorrect}`);

  if (!results.sectionExists) {
    console.log('\n❌ CRITICAL: Directors section not found in accordion_sections');
  }
  if (results.pagesFound === 0) {
    console.log('\n❌ CRITICAL: No Directors pages found');
  }
  if (!results.organizationMatch) {
    console.log('\n⚠️ WARNING: Organization filtering may be excluding pages');
  }
  if (!results.sectorMatch) {
    console.log('\n⚠️ WARNING: Sector filtering may be excluding pages');
  }
  if (!results.associationCorrect) {
    console.log('\n⚠️ WARNING: Page-section association may be incorrect');
  }

  console.log('\n💡 RECOMMENDATIONS');
  console.log('==================');
  console.log('1. Run the debug queries above to check actual database state');
  console.log('2. Verify organization_name and sector values match expected values');
  console.log('3. Check if Directors section is_active = true');
  console.log('4. Ensure page_prefix values match section_key mapping');
  console.log('5. Check browser console for any filtering errors');
};

debugAccordionBuild();
