/**
 * Comprehensive Analysis: Testing transformToHierarchy Function
 * 
 * This script will thoroughly test the enhanced transformToHierarchy function
 * to identify exactly what's wrong with the Directors section.
 */

console.log('🔍 COMPREHENSIVE ANALYSIS: Testing transformToHierarchy');
console.log('======================================================');

// The actual transformToHierarchy function from the accordion component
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
      // CRITICAL ANALYSIS: This is where the issue might be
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
        if (parentPage) {
          console.log(`    Parent name: ${parentPage.page_name}`);
        } else {
          console.log(`    ⚠️ Parent missing - will create virtual subsection`);
        }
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
          // Virtual parent case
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
      display_name: 'Director
