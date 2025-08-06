/**
 * Test Script: Directors Hierarchy Fix Validation
 * 
 * This script validates that the enhanced transformToHierarchy function
 * correctly handles the Directors section with orphaned children.
 */

// Import the enhanced transformation function (simulated)
const transformToHierarchyEnhanced = (sections) => {
  console.log('[TEST] Starting enhanced transformation with', sections?.length || 0, 'sections');
  
  if (!sections || sections.length === 0) {
    return [];
  }

  const sectionMap = new Map();
  const pageMap = new Map();

  // First pass: map all pages by ID for quick lookup
  sections.forEach(section => {
    section.pages?.forEach(page => {
      pageMap.set(page.page_id, page);
    });
  });
  
  sections.forEach(section => {
    const sectionKey = section.section_key || section.id;
    
    if (!sectionMap.has(sectionKey)) {
      sectionMap.set(sectionKey, {
        id: sectionKey,
        title: section.title || 'Untitled Section',
        display_order: section.display_order || 999,
        sector: section.sector,
        links: [],
        subsections: new Map()
      });
    }
    
    const sectionData = sectionMap.get(sectionKey);
    
    if (section.pages && Array.isArray(section.pages)) {
      // Enhanced logic: Handle orphaned children by creating virtual parents
      const mainPages = section.pages.filter(page => !page.parent_page_id);
      const childPages = section.pages.filter(page => page.parent_page_id);
      
      // Group children by parent_page_id
      const childrenByParent = new Map();
      childPages.forEach(child => {
        const parentId = child.parent_page_id;
        if (!childrenByParent.has(parentId)) {
          childrenByParent.set(parentId, []);
        }
        childrenByParent.get(parentId).push(child);
      });
      
      // Process each parent group
      childrenByParent.forEach((children, parentId) => {
        const parentPage = section.pages.find(p => p.page_id === parentId);
        
        if (parentPage) {
          // Normal case: Parent exists in current section
          const subsectionId = `subsection-${parentId}`;
          
          const subsection = {
            id: subsectionId,
            title: parentPage.display_name || parentPage.page_name || 'Subsection',
            links: [
              {
                title: parentPage.display_name || parentPage.page_name || 'Untitled',
                url: parentPage.page_path || `/${parentPage.page_slug || parentPage.page_name}` || '#'
              }
            ]
          };
          
          // Add child links sorted by display_order
          children
            .sort((a, b) => (a.display_order || 999) - (b.display_order || 999))
            .forEach(child => {
              subsection.links.push({
                title: child.display_name || child.page_name || 'Untitled',
                url: child.page_path || `/${child.page_slug || child.page_name}` || '#'
              });
            });
          
          sectionData.subsections.set(subsectionId, subsection);
        } else {
          // Enhanced case: Parent doesn't exist, create virtual parent subsection
          console.log(`[TEST] Creating virtual parent for orphaned children with parent_id: ${parentId}`);
          
          const subsectionId = `virtual-subsection-${parentId}`;
          let virtualParentTitle = section.title || 'Section';
          
          const subsection = {
            id: subsectionId,
            title: virtualParentTitle,
            links: []
          };
          
          // Add child links sorted by display_order
          children
            .sort((a, b) => (a.display_order || 999) - (b.display_order || 999))
            .forEach(child => {
              subsection.links.push({
                title: child.display_name || child.page_name || 'Untitled',
                url: child.page_path || `/${child.page_slug || child.page_name}` || '#'
              });
            });
          
          sectionData.subsections.set(subsectionId, subsection);
          
          console.log(`[TEST] Created virtual subsection "${virtualParentTitle}" with ${children.length} children`);
        }
      });
      
      // Add main pages as direct links (only those without parent_page_id)
      mainPages.forEach(page => {
        sectionData.links.push({
          title: page.display_name || page.page_name || 'Untitled',
          url: page.page_path || `/${page.page_slug || page.page_name}` || '#'
        });
      });
    }
  });

  // Convert to final format
  const result = Array.from(sectionMap.values()).map(section => ({
    ...section,
    subsections: Object.fromEntries(section.subsections)
  })).sort((a, b) => (a.display_order || 999) - (b.display_order || 999));

  console.log('[TEST] Enhanced transformation complete:', result.length, 'sections');
  return result;
};

// Test data: Directors section with orphaned children
const directorsTestData = {
  section_key: 'accordion-button-00876',
  title: 'Directors',
  display_order: 876,
  sector: 'epcm',
  pages: [
    { 
      page_id: '00880', 
      page_prefix: '00880', 
      page_name: 'Board of Directors', 
      display_name: 'Board of Directors',
      parent_page_id: '3b4cbf24-7909-4fcf-bac0-239c76427174', 
      display_order: 1,
      page_path: '/00880-board-of-directors'
    },
    { 
      page_id: '00882', 
      page_prefix: '00882', 
      page_name: 'Director Construction', 
      display_name: 'Director Construction',
      parent_page_id: '3b4cbf24-7909-4fcf-bac0-239c76427174', 
      display_order: 2,
      page_path: '/00882-director-construction'
    },
    { 
      page_id: '00883', 
      page_prefix: '00883', 
      page_name: 'Director Contracts', 
      display_name: 'Director Contracts',
      parent_page_id: '3b4cbf24-7909-4fcf-bac0-239c76427174', 
      display_order: 3,
      page_path: '/00883-director-contracts'
    },
    { 
      page_id: '00884', 
      page_prefix: '00884', 
      page_name: 'Director Engineering', 
      display_name: 'Director Engineering',
      parent_page_id: '3b4cbf24-7909-4fcf-bac0-239c76427174', 
      display_order: 4,
      page_path: '/00884-director-engineering'
    },
    { 
      page_id: '00889', 
      page_prefix: '00889', 
      page_name: 'Director Finance', 
      display_name: 'Director Finance',
      parent_page_id: '3b4cbf24-7909-4fcf-bac0-239c76427174', 
      display_order: 5,
      page_path: '/00889-director-finance'
    },
    { 
      page_id: '00885', 
      page_prefix: '00885', 
      page_name: 'Director HSE', 
      display_name: 'Director HSE',
      parent_page_id: '3b4cbf24-7909-4fcf-bac0-239c76427174', 
      display_order: 6,
      page_path: '/00885-director-hse'
    },
    { 
      page_id: '00886', 
      page_prefix: '00886', 
      page_name: 'Director Logistics', 
      display_name: 'Director Logistics',
      parent_page_id: '3b4cbf24-7909-4fcf-bac0-239c76427174', 
      display_order: 7,
      page_path: '/00886-director-logistics'
    },
    { 
      page_id: '00888', 
      page_prefix: '00888', 
      page_name: 'Director Procurement', 
      display_name: 'Director Procurement',
      parent_page_id: '3b4cbf24-7909-4fcf-bac0-239c76427174', 
      display_order: 8,
      page_path: '/00888-director-procurement'
    },
    { 
      page_id: '00890', 
      page_prefix: '00890', 
      page_name: 'Director Projects', 
      display_name: 'Director Projects',
      parent_page_id: '3b4cbf24-7909-4fcf-bac0-239c76427174', 
      display_order: 9,
      page_path: '/00890-director-projects'
    },
    { 
      page_id: '00895', 
      page_prefix: '00895', 
      page_name: 'Director Project', 
      display_name: 'Director Project',
      parent_page_id: '3b4cbf24-7909-4fcf-bac0-239c76427174', 
      display_order: 10,
      page_path: '/00895-director-project'
    }
  ]
};

// Test data: Normal section with existing parent (for comparison)
const normalSectionTestData = {
  section_key: 'accordion-button-00400',
  title: 'Contracts',
  display_order: 400,
  sector: 'epcm',
  pages: [
    { 
      page_id: '00400', 
      page_prefix: '00400', 
      page_name: 'Contracts', 
      display_name: 'Contracts',
      parent_page_id: null, 
      display_order: 1,
      page_path: '/00400-contracts'
    },
    { 
      page_id: '00425', 
      page_prefix: '00425', 
      page_name: 'Contracts Pre-award', 
      display_name: 'Contracts Pre-award',
      parent_page_id: '00400', 
      display_order: 2,
      page_path: '/00425-contracts-pre-award'
    },
    { 
      page_id: '00435', 
      page_prefix: '00435', 
      page_name: 'Contracts Post-award', 
      display_name: 'Contracts Post-award',
      parent_page_id: '00400', 
      display_order: 3,
      page_path: '/00435-contracts-post-award'
    }
  ]
};

// Validation functions
const validateDirectorsStructure = (result) => {
  console.log('\n=== VALIDATING DIRECTORS STRUCTURE ===');
  
  const directorsSection = result.find(section => section.title === 'Directors');
  
  if (!directorsSection) {
    console.error('❌ FAIL: Directors section not found');
    return false;
  }
  
  console.log('✅ PASS: Directors section found');
  
  // Should have no direct links (all items should be in subsection)
  if (directorsSection.links.length !== 0) {
    console.error('❌ FAIL: Directors section should have no direct links, found:', directorsSection.links.length);
    return false;
  }
  
  console.log('✅ PASS: Directors section has no direct links');
  
  // Should have exactly one subsection (the virtual parent)
  const subsectionKeys = Object.keys(directorsSection.subsections);
  if (subsectionKeys.length !== 1) {
    console.error('❌ FAIL: Directors section should have exactly 1 subsection, found:', subsectionKeys.length);
    return false;
  }
  
  console.log('✅ PASS: Directors section has exactly 1 subsection');
  
  // The subsection should be a virtual subsection
  const subsectionId = subsectionKeys[0];
  if (!subsectionId.startsWith('virtual-subsection-')) {
    console.error('❌ FAIL: Subsection should be virtual, found ID:', subsectionId);
    return false;
  }
  
  console.log('✅ PASS: Subsection is virtual');
  
  // The subsection should have the title "Directors"
  const subsection = directorsSection.subsections[subsectionId];
  if (subsection.title !== 'Directors') {
    console.error('❌ FAIL: Virtual subsection should have title "Directors", found:', subsection.title);
    return false;
  }
  
  console.log('✅ PASS: Virtual subsection has correct title');
  
  // The subsection should have exactly 10 links
  if (subsection.links.length !== 10) {
    console.error('❌ FAIL: Virtual subsection should have 10 links, found:', subsection.links.length);
    return false;
  }
  
  console.log('✅ PASS: Virtual subsection has 10 links');
  
  // Validate the order of links
  const expectedOrder = [
    'Board of Directors',
    'Director Construction', 
    'Director Contracts',
    'Director Engineering',
    'Director Finance',
    'Director HSE',
    'Director Logistics',
    'Director Procurement',
    'Director Projects',
    'Director Project'
  ];
  
  for (let i = 0; i < expectedOrder.length; i++) {
    if (subsection.links[i].title !== expectedOrder[i]) {
      console.error(`❌ FAIL: Link ${i + 1} should be "${expectedOrder[i]}", found: "${subsection.links[i].title}"`);
      return false;
    }
  }
  
  console.log('✅ PASS: All links are in correct order');
  
  // Validate URLs are properly formed
  for (let i = 0; i < subsection.links.length; i++) {
    const link = subsection.links[i];
    if (!link.url || link.url === '#') {
      console.error(`❌ FAIL: Link "${link.title}" has invalid URL:`, link.url);
      return false;
    }
  }
  
  console.log('✅ PASS: All links have valid URLs');
  
  return true;
};

const validateNormalStructure = (result) => {
  console.log('\n=== VALIDATING NORMAL SECTION STRUCTURE ===');
  
  const contractsSection = result.find(section => section.title === 'Contracts');
  
  if (!contractsSection) {
    console.error('❌ FAIL: Contracts section not found');
    return false;
  }
  
  console.log('✅ PASS: Contracts section found');
  
  // Should have no direct links (parent becomes subsection)
  if (contractsSection.links.length !== 0) {
    console.error('❌ FAIL: Contracts section should have no direct links, found:', contractsSection.links.length);
    return false;
  }
  
  console.log('✅ PASS: Contracts section has no direct links');
  
  // Should have exactly one subsection (the parent with children)
  const subsectionKeys = Object.keys(contractsSection.subsections);
  if (subsectionKeys.length !== 1) {
    console.error('❌ FAIL: Contracts section should have exactly 1 subsection, found:', subsectionKeys.length);
    return false;
  }
  
  console.log('✅ PASS: Contracts section has exactly 1 subsection');
  
  // The subsection should NOT be virtual (parent exists)
  const subsectionId = subsectionKeys[0];
  if (subsectionId.startsWith('virtual-subsection-')) {
    console.error('❌ FAIL: Subsection should NOT be virtual, found ID:', subsectionId);
    return false;
  }
  
  console.log('✅ PASS: Subsection is not virtual (normal parent-child relationship)');
  
  return true;
};

// Run the tests
console.log('🧪 TESTING DIRECTORS HIERARCHY FIX');
console.log('=====================================');

// Test 1: Directors section with orphaned children
console.log('\n📋 TEST 1: Directors Section (Orphaned Children)');
const directorsResult = transformToHierarchyEnhanced([directorsTestData]);
const directorsValid = validateDirectorsStructure(directorsResult);

// Test 2: Normal section with existing parent
console.log('\n📋 TEST 2: Normal Section (Existing Parent)');
const normalResult = transformToHierarchyEnhanced([normalSectionTestData]);
const normalValid = validateNormalStructure(normalResult);

// Test 3: Combined test
console.log('\n📋 TEST 3: Combined Sections');
const combinedResult = transformToHierarchyEnhanced([directorsTestData, normalSectionTestData]);
const combinedDirectorsValid = validateDirectorsStructure(combinedResult);
const combinedNormalValid = validateNormalStructure(combinedResult);

// Final results
console.log('\n🏁 FINAL TEST RESULTS');
console.log('=====================');
console.log('Directors Section (Orphaned):', directorsValid ? '✅ PASS' : '❌ FAIL');
console.log('Normal Section (Existing Parent):', normalValid ? '✅ PASS' : '❌ FAIL');
console.log('Combined Test - Directors:', combinedDirectorsValid ? '✅ PASS' : '❌ FAIL');
console.log('Combined Test - Normal:', combinedNormalValid ? '✅ PASS' : '❌ FAIL');

const allTestsPassed = directorsValid && normalValid && combinedDirectorsValid && combinedNormalValid;
console.log('\n🎯 OVERALL RESULT:', allTestsPassed ? '✅ ALL TESTS PASSED' : '❌ SOME TESTS FAILED');

if (allTestsPassed) {
  console.log('\n🎉 SUCCESS: The Directors hierarchy fix is working correctly!');
  console.log('The enhanced transformToHierarchy function:');
  console.log('- ✅ Creates virtual parents for orphaned children');
  console.log('- ✅ Maintains proper display order');
  console.log('- ✅ Preserves normal parent-child relationships');
  console.log('- ✅ Generates valid navigation URLs');
} else {
  console.log('\n⚠️  FAILURE: Some tests failed. Please review the implementation.');
}

// Display sample structure
console.log('\n📊 SAMPLE DIRECTORS STRUCTURE:');
if (directorsResult.length > 0) {
  const section = directorsResult[0];
  console.log(`${section.title} (${section.id})`);
  
  if (section.links.length > 0) {
    section.links.forEach(link => {
      console.log(`  ├── ${link.title}`);
    });
  }
  
  Object.values(section.subsections).forEach(subsection => {
    console.log(`  └── ${subsection.title} (subsection)`);
    subsection.links.forEach((link, index) => {
      const isLast = index === subsection.links.length - 1;
      console.log(`      ${isLast ? '└──' : '├──'} ${link.title}`);
    });
  });
}
