/**
 * Complete Transform Test: Directors Section Analysis
 * 
 * This script tests the actual transformToHierarchy function with real Directors data
 */

console.log('🔍 COMPLETE TRANSFORM TEST: Directors Section');
console.log('=============================================');

// The actual transformToHierarchy function
const transformToHierarchy = (sections) => {
  console.log('[TRANSFORM] Starting with', sections?.length || 0, 'sections');
  
  if (!sections || sections.length === 0) {
    return [];
  }

  const sectionMap = new Map();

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
      // CRITICAL: This is the actual logic from the component
      const mainPages = section.pages.filter(page => !page.parent_page_id);
      const childPages = section.pages.filter(page => page.parent_page_id);
      
      console.log(`[TRANSFORM] Section "${section.title}":`);
      console.log(`  - Total pages: ${section.pages.length}`);
      console.log(`  - Main pages (no parent): ${mainPages.length}`);
      console.log(`  - Child pages (has parent): ${childPages.length}`);
      
      // Group children by parent_page_id
      const childrenByParent = new Map();
      childPages.forEach(child => {
        const parentId = child.parent_page_id;
        if (!childrenByParent.has(parentId)) {
          childrenByParent.set(parentId, []);
        }
        childrenByParent.get(parentId).push(child);
      });
      
      console.log(`[TRANSFORM] Children grouped by parent:`);
      childrenByParent.forEach((children, parentId) => {
        const parentPage = section.pages.find(p => p.page_id === parentId);
        console.log(`  - Parent ID ${parentId}: ${children.length} children`);
        console.log(`    Parent exists in section: ${!!parentPage}`);
      });
      
      // Process each parent group
      childrenByParent.forEach((children, parentId) => {
        const parentPage = section.pages.find(p => p.page_id === parentId);
        
        if (parentPage) {
          // Normal case: Parent exists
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
          // Virtual parent case - THIS IS THE KEY FIX
          const subsectionId = `virtual-subsection-${parentId}`;
          const subsection = {
            id: subsectionId,
            title: section.title || 'Section',
            links: []
          };
          
          children
            .sort((a, b) => (a.display_order || 999) - (b.display_order || 999))
            .forEach(child => {
              subsection.links.push({
                title: child.display_name || child.page_name || 'Untitled',
                url: child.page_path || `/${child.page_slug || child.page_name}` || '#'
              });
            });
          
          sectionData.subsections.set(subsectionId, subsection);
        }
      });
      
      // Add main pages as direct links
      mainPages.forEach(page => {
        sectionData.links.push({
          title: page.display_name || page.page_name || 'Untitled',
          url: page.page_path || `/${page.page_slug || page.page_name}` || '#'
        });
      });
    }
  });

  const result = Array.from(sectionMap.values()).map(section => ({
    ...section,
    subsections: Object.fromEntries(section.subsections)
  })).sort((a, b) => (a.display_order || 999) - (b.display_order || 999));

  console.log('[TRANSFORM] Complete:', result.length, 'sections');
  return result;
};

// Complete Directors test data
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

// Test data: Normal section for comparison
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

// Analysis functions
const analyzeSection = (section, result) => {
  const transformedSection = result.find(s => s.title === section.title);
  
  if (!transformedSection) {
    console.log(`❌ Section "${section.title}" not found in results`);
    return { hasOrphanedChildren: false, isFixed: false };
  }
  
  const hasOrphanedChildren = section.pages.some(page => 
    page.parent_page_id && !section.pages.find(p => p.page_id === page.parent_page_id)
  );
  
  const hasVirtualSubsections = Object.keys(transformedSection.subsections).some(key => 
    key.startsWith('virtual-subsection-')
  );
  
  console.log(`\n📋 ANALYSIS: ${section.title}`);
  console.log(`   Total pages: ${section.pages.length}`);
  console.log(`   Has orphaned children: ${hasOrphanedChildren}`);
  console.log(`   Has virtual subsections: ${hasVirtualSubsections}`);
  console.log(`   Direct links: ${transformedSection.links.length}`);
  console.log(`   Subsections: ${Object.keys(transformedSection.subsections).length}`);
  
  if (hasOrphanedChildren && hasVirtualSubsections) {
    console.log(`   ✅ FIXED - Virtual subsection created`);
    const subsection = Object.values(transformedSection.subsections)[0];
    console.log(`   └── ${subsection.title} (${subsection.links.length} links)`);
    subsection.links.forEach((link, i) => {
      console.log(`       ${i === subsection.links.length - 1 ? '└──' : '├──'} ${link.title}`);
    });
    return { hasOrphanedChildren: true, isFixed: true };
  } else if (hasOrphanedChildren && !hasVirtualSubsections) {
    console.log(`   ❌ NOT FIXED - Orphaned children still exist`);
    return { hasOrphanedChildren: true, isFixed: false };
  } else if (!hasOrphanedChildren && Object.keys(transformedSection.subsections).length > 0) {
    console.log(`   ✅ NORMAL - Proper parent-child relationships`);
    return { hasOrphanedChildren: false, isFixed: true };
  } else {
    console.log(`   ✅ SIMPLE - No hierarchical structure needed`);
    return { hasOrphanedChildren: false, isFixed: true };
  }
};

// Run comprehensive tests
console.log('\n🧪 RUNNING COMPREHENSIVE TESTS');
console.log('==============================');

// Test 1: Directors section with orphaned children
console.log('\n📊 TEST 1: Directors Section (Orphaned Children)');
const directorsResult = transformToHierarchy([directorsTestData]);
const directorsAnalysis = analyzeSection(directorsTestData, directorsResult);

// Test 2: Normal section with existing parent
console.log('\n📊 TEST 2: Normal Section (Existing Parent)');
const normalResult = transformToHierarchy([normalSectionTestData]);
const normalAnalysis = analyzeSection(normalSectionTestData, normalResult);

// Test 3: Combined test
console.log('\n📊 TEST 3: Combined Sections');
const combinedResult = transformToHierarchy([directorsTestData, normalSectionTestData]);
const combinedDirectorsAnalysis = analyzeSection(directorsTestData, combinedResult);
const combinedNormalAnalysis = analyzeSection(normalSectionTestData, combinedResult);

// Summary
console.log('\n🎯 FINAL RESULTS');
console.log('================');
console.log('Directors Section:', directorsAnalysis.isFixed ? '✅ FIXED' : '❌ BROKEN');
console.log('Normal Section:', normalAnalysis.isFixed ? '✅ WORKING' : '❌ BROKEN');
console.log('Combined - Directors:', combinedDirectorsAnalysis.isFixed ? '✅ FIXED' : '❌ BROKEN');
console.log('Combined - Normal:', combinedNormalAnalysis.isFixed ? '✅ WORKING' : '❌ BROKEN');

// Detailed structure output
console.log('\n📋 DETAILED STRUCTURE OUTPUT');
console.log('============================');
directorsResult.forEach(section => {
  console.log(`\n${section.title} (${section.id})`);
  console.log(`  Direct links: ${section.links.length}`);
  console.log(`  Subsections: ${Object.keys(section.subsections).length}`);
  
  Object.values(section.subsections).forEach(subsection => {
    console.log(`  └── ${subsection.title} (${subsection.links.length} links)`);
    subsection.links.forEach((link, i) => {
      console.log(`      ${i === subsection.links.length - 1 ? '└──' : '├──'} ${link.title}`);
    });
  });
});
