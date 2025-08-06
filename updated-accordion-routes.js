import express from 'express';
import supabase from '../config/supabase.js';

const router = express.Router();

/**
 * Transform sections to accordion format using database hierarchy
 */
async function transformSectionsToAccordionFormat(sections) {
  console.log('🔄 [ACCORDION_TRANSFORM] Starting HIERARCHY-AWARE transformation...');
  
  // Get all pages to create proper hierarchy
  console.log('🔍 [ACCORDION_TRANSFORM] Fetching pages from database...');
  const { data: pages, error: pagesError } = await supabase
    .from('pages')
    .select('*')
    .eq('is_active', true);
    
  if (pagesError) {
    console.error('❌ [ACCORDION_TRANSFORM] Error fetching pages:', pagesError);
    return sections.map(section => ({
      id: section.section_key || `section-${section.id}`,
      title: section.title || 'Untitled Section',
      sector: section.sector,
      display_order: section.display_order,
      links: [],
      subsections: {}
    }));
  }
  
  console.log(`✅ [ACCORDION_TRANSFORM] Successfully fetched ${pages?.length || 0} pages`);
  
  // Get section hierarchy relationships
  console.log('🔍 [ACCORDION_TRANSFORM] Fetching section hierarchy relationships...');
  const { data: hierarchyData, error: hierarchyError } = await supabase
    .from('section_hierarchy')
    .select('*');
  
  const hierarchyMap = new Map();
  if (!hierarchyError && hierarchyData) {
    hierarchyData.forEach(rel => {
      if (!hierarchyMap.has(rel.parent_section_key)) {
        hierarchyMap.set(rel.parent_section_key, []);
      }
      hierarchyMap.get(rel.parent_section_key).push(rel);
    });
  }
  
  console.log(`✅ [ACCORDION_TRANSFORM] Loaded ${hierarchyData?.length || 0} hierarchy relationships`);
  
  const transformedSections = sections.map(section => {
    const sectionPrefix = section.section_key?.replace('accordion-button-', '');
    console.log(`🔄 [ACCORDION_TRANSFORM] Processing section: ${section.title} (${sectionPrefix})`);
    
    // For hierarchy level 0 sections, get their children from hierarchy table
    if (section.hierarchy_level === 0) {
      const childSections = hierarchyMap.get(section.section_key) || [];
      console.log(`🔍 [ACCORDION_TRANSFORM] Found ${childSections.length} child sections for ${section.title}`);
      
      // Get pages for this main section
      const mainSectionPages = pages.filter(page => 
        page.page_prefix === sectionPrefix && !page.parent_page_id
      );
      
      // Get ALL pages that belong to this section hierarchy
      const allSectionPages = [...mainSectionPages];
      
      // For each main section page, get all its descendants recursively
      const getDescendants = (parentId) => {
        const children = pages.filter(page => page.parent_page_id === parentId);
        children.forEach(child => {
          allSectionPages.push(child);
          // Recursively get grandchildren
          getDescendants(child.page_id);
        });
      };
      
      mainSectionPages.forEach(mainPage => {
        getDescendants(mainPage.page_id);
      });
      
      console.log(`🔍 [ACCORDION_TRANSFORM] Found ${allSectionPages.length} pages for section ${sectionPrefix}`);
      
      // Separate main pages from child pages
      const mainPages = allSectionPages.filter(page => !page.parent_page_id);
      const childPages = allSectionPages.filter(page => page.parent_page_id);
      
      // Add main pages as direct links
      const links = [];
      mainPages.forEach(page => {
        links.push({
          title: page.display_name || page.page_name || 'Untitled',
          url: page.page_path || `/${page.page_slug || page.page_name}` || '#'
        });
      });
      
      // Group child pages by their parent
      const childrenByParent = new Map();
      childPages.forEach(child => {
        const parentId = child.parent_page_id;
        if (!childrenByParent.has(parentId)) {
          childrenByParent.set(parentId, []);
        }
        childrenByParent.get(parentId).push(child);
      });
      
      // Create subsections for parents that have children
      const subsections = {};
      
      // Process virtual child sections from hierarchy table
      for (const childRel of childSections) {
        const childSection = sections.find(s => s.section_key === childRel.child_section_key);
        if (childSection && childSection.is_virtual) {
          const childPrefix = childSection.section_key?.replace('accordion-button-', '');
          const childPages = pages.filter(page => 
            page.page_prefix === childPrefix || page.parent_page_id === childPages.find(p => p.page_prefix === childPrefix)?.page_id
          );
          
          if (childPages.length > 0) {
            const subsectionId = `virtual-subsection-${childSection.section_key}`;
            const subsection = {
              id: subsectionId,
              title: childSection.title,
              links: childPages.map(page => ({
                title: page.display_name || page.page_name || 'Untitled',
                url: page.page_path || `/${page.page_slug || page.page_name}` || '#'
              }))
            };
            subsections[subsectionId] = subsection;
          }
        }
      }
      
      // Process page-based subsections
      childrenByParent.forEach((children, parentId) => {
        const parentPage = allSectionPages.find(p => p.page_id === parentId);
        if (parentPage) {
          const subsectionId = `subsection-${parentId}`;
          
          // Create subsection with parent as first link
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
          
          // Add child links
          children.forEach(child => {
            subsection.links.push({
              title: child.display_name || child.page_name || 'Untitled',
              url: child.page_path || `/${child.page_slug || child.page_name}` || '#'
            });
          });
          
          subsections[subsectionId] = subsection;
          
          // Remove parent from main links since it's now a subsection
          const parentTitle = parentPage.display_name || parentPage.page_name;
          const linkIndex = links.findIndex(link => link.title === parentTitle);
          if (linkIndex !== -1) {
            links.splice(linkIndex, 1);
          }
        }
      });
      
      const transformed = {
        id: section.section_key || `section-${section.id}`,
        title: section.title || 'Untitled Section',
        sector: section.sector,
        display_order: section.display_order,
        links: links,
        subsections: subsections
      };
      
      const totalLinks = links.length + Object.values(subsections).reduce((sum, sub) => sum + sub.links.length, 0);
      console.log(`✅ [ACCORDION_TRANSFORM] Transformed "${section.title}" with ${links.length} direct links and ${Object.keys(subsections).length} subsections (${totalLinks} total links)`);
      return transformed;
    } else {
      // For non-level-0 sections, return simplified structure
      return {
        id: section.section_key || `section-${section.id}`,
        title: section.title || 'Untitled Section',
        sector: section.sector,
        display_order: section.display_order,
        links: [],
        subsections: {}
      };
    }
  });
  
  // Filter to only include level 0 sections (main buttons)
  const mainSections = transformedSections.filter(section => 
    sections.find(s => s.section_key === section.id)?.hierarchy_level === 0
  );
  
  // Sort by display_order
  mainSections.sort((a, b) => (a.display_order || 999) - (b.display_order || 999));
  
  console.log('✅ [ACCORDION_TRANSFORM] HIERARCHY-AWARE transformation complete');
  return mainSections;
}

/**
 * GET /api/accordion-sections
 * Get all accordion sections with hierarchy-aware filtering
 */
router.get('/', async (req, res) => {
  console.log('🔍 [ACCORDION_API] GET /api/accordion-sections called');
  console.log('🔍 [ACCORDION_API] Query params:', req.query);
  
  try {
    const { sector, organization_id, active_only = 'true' } = req.query;
    
    // Build query - only get level 0 sections (main buttons) and active sections
    let query = supabase
      .from('accordion_sections')
      .select('*')
      .eq('hierarchy_level', 0) // Only main sections
      .order('display_order');
    
    // Apply filters
    if (sector) {
      console.log(`🔍 [ACCORDION_API] Filtering by sector: ${sector}`);
      query = query.eq('sector', sector);
    }
    
    if (active_only === 'true') {
      console.log('🔍 [ACCORDION_API] Filtering for active sections only');
      query = query.eq('is_active', true);
    }
    
    console.log('🔍 [ACCORDION_API] Executing query...');
    const { data: sections, error } = await query;
    
    if (error) {
      console.error('❌ [ACCORDION_API] Database error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch accordion sections',
        error: error.message
      });
    }
    
    console.log(`✅ [ACCORDION_API] Found ${sections.length} main accordion sections`);
    
    // For EPCM organization, include both global and epcm sectors
    let filteredSections = sections;
    if (organization_id === '90cd635a-380f-4586-a3b7-a09103b6df94') { // EPCM org ID
      console.log('🔍 [ACCORDION_API] EPCM organization detected - including global + epcm sectors');
      filteredSections = sections.filter(section => 
        section.sector === 'global' || section.sector === 'epcm'
      );
      console.log(`🔍 [ACCORDION_API] Filtered to ${filteredSections.length} sections for EPCM`);
    }
    
    // Transform sections to accordion component format using hierarchy
    console.log('🔄 [ACCORDION_API] Transforming sections to accordion format...');
    const transformedSections = await transformSectionsToAccordionFormat(filteredSections);
    
    // Log section details for debugging
    console.log('📋 [ACCORDION_API] Sections being returned:');
    transformedSections.forEach((section, index) => {
      console.log(`   ${index + 1}. ${section.title} (${section.sector}) - Key: ${section.id} - Order: ${section.display_order} - Links: ${section.links?.length || 0}`);
    });
    
    res.json({
      success: true,
      sections: transformedSections,
      total: transformedSections.length,
      filters_applied: {
        sector: sector || 'none',
        organization_id: organization_id || 'none',
        active_only: active_only === 'true'
      }
    });
    
  } catch (error) {
    console.error('❌ [ACCORDION_API] Unexpected error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

export default router;
