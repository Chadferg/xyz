/**
 * Deep Analysis: Comprehensive Testing of transformToHierarchy Function
 * 
 * This script will thoroughly test the enhanced transformToHierarchy function
 * to identify exactly what's wrong with the Directors section and other affected sections.
 */

console.log('🔍 DEEP ANALYSIS: Comprehensive Testing of transformToHierarchy');
console.log('==============================================================');

// Import the actual transformToHierarchy function from the accordion component
const transformToHierarchy = (sections) => {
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
      
      console.log(`[ACCORDION_TRANSFORM] Section "${section.title}": ${mainPages.length} main pages, ${childPages.length} child pages`);
      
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
          console.log(`[ACCORDION_TRANSFORM] Section "${section.title}": Found existing parent "${parentPage.page_name}" with ${children.length} children`);
          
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
          console.log(`[ACCORDION_TRANSFORM] Section "${section.title}": Creating virtual parent for ${children.length} orphaned children with parent_id: ${parentId}`);
          
          const subsectionId = `virtual-subsection-${parentId}`;
          
          // Create virtual parent title based on section context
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

// Test data: Real Directors section data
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
      parent_page_id: '3b4
