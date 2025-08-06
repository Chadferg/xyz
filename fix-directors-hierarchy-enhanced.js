/**
 * Enhanced Directors Hierarchy Fix
 * 
 * This fix enhances the transformToHierarchy function to handle cases where
 * child pages reference a parent_page_id that doesn't exist in the current
 * section's pages array.
 * 
 * Strategy: Create virtual parent sections for orphaned children
 */

// Enhanced transformToHierarchy function
const transformToHierarchyEnhanced = (sections) => {
  console.log('[ACCORDION_TRANSFORM] Starting enhanced transformation with', sections?.length || 0, 'sections');
  
  if (!sections || sections.length === 0) {
    console.log('[ACCORDION_TRANSFORM] No sections to transform');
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
          console.log(`[ACCORDION_TRANSFORM] Creating virtual parent for orphaned children with parent_id: ${parentId}`);
          
          const subsectionId = `virtual-subsection-${parentId}`;
          
          // Create virtual parent title based on section context
          let virtualParentTitle = 'Directors'; // Default for Directors section
          if (section.title?.toLowerCase().includes('director')) {
            virtualParentTitle = section.title;
          }
          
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
          
          console.log(`[ACCORDION_TRANSFORM] Created virtual subsection "${virtualParentTitle}" with ${children.length} children`);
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

  console.log('[ACCORDION_TRANSFORM] Enhanced transformation complete:', result.length, 'sections');
  return result;
};

// Test the enhanced function with Directors data
const directorsTestData = {
  section_key: 'accordion-button-00876',
  title: 'Directors',
  pages: [
    { page_id: '00880', page_prefix: '00880', page_name: 'Board of Directors', parent_page_id: '3b4cbf24-7909-4fcf-bac0-239c76427174', display_order: 1 },
    { page_id: '00882', page_prefix: '00882', page_name: 'Director Construction', parent_page_id: '3b4cbf24-7909-4fcf-bac0-239c76427174', display_order: 2 },
    { page_id: '00883', page_prefix: '00883', page_name: 'Director Contracts', parent_page_id: '3b4cbf24-7909-4fcf-bac0-239c76427174', display_order: 3 },
    { page_id: '00884', page_prefix: '00884', page_name: 'Director Engineering', parent_page_id: '3b4cbf24-7909-4fcf-bac0-239c76427174', display_order: 4 },
    { page_id: '00889', page_prefix: '00889', page_name: 'Director Finance', parent_page_id: '3b4cbf24-7909-4fcf-bac0-239c76427174', display_order: 5 },
    { page_id: '00885', page_prefix: '00885', page_name: 'Director HSE', parent_page_id: '3b4cbf24-7909-4fcf-bac0-239c76427174', display_order: 6 },
    { page_id: '00886', page_prefix: '00886', page_name: 'Director Logistics', parent_page_id: '3b4cbf24-7909-4fcf-bac0-239c76427174', display_order: 7 },
    { page_id: '00888', page_prefix: '00888', page_name: 'Director Procurement', parent_page_id: '3b4cbf24-7909-4fcf-bac0-239c76427174', display_order: 8 },
    { page_id: '00890', page_prefix: '00890', page_name: 'Director Projects', parent_page_id: '3b4cbf24-7909-4fcf-bac0-239c76427174', display_order: 9 },
    { page_id: '00895', page_prefix: '00895', page_name: 'Director Project', parent_page_id: '3b4cbf24-7909-4fcf-bac0-239c76427174', display_order: 10 }
  ]
};

console.log('=== TESTING ENHANCED DIRECTORS HIERARCHY ===');
const result = transformToHierarchyEnhanced([directorsTestData]);

console.log('\n=== RESULTS ===');
console.log('Section Title:', result[0]?.title);
console.log('Direct Links:', result[0]?.links?.length || 0);
console.log('Subsections:', Object.keys(result[0]?.subsections || {}).length);

if (result[0]?.subsections) {
  Object.values(result[0].subsections).forEach(subsection => {
    console.log(`\nSubsection: ${subsection.title}`);
    console.log(`Links: ${subsection.links?.length || 0}`);
    subsection.links?.forEach((link, index) => {
      console.log(`  ${index + 1}. ${link.title}`);
    });
  });
}

console.log('\n=== EXPECTED STRUCTURE ===');
console.log('Directors (main section)');
console.log('  └── Directors (virtual subsection)');
console.log('      ├── Board of Directors');
console.log('      ├── Director Construction');
console.log('      ├── Director Contracts');
console.log('      ├── Director Engineering');
console.log('      ├── Director Finance');
console.log('      ├── Director HSE');
console.log('      ├── Director Logistics');
console.log('      ├── Director Procurement');
console.log('      ├── Director Projects');
console.log('      └── Director Project');
