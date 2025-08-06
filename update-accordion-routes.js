#!/usr/bin/env node

/**
 * Update accordion routes to handle sector mapping properly
 */

const fs = require('fs');
const path = require('path');

// Read the current routes file
const routesPath = '/Users/_PropAI/simandou-ai-bundle/server/src/routes/accordion-sections-routes.js';
let routesContent = fs.readFileSync(routesPath, 'utf8');

// Add sector mapping utility
const sectorMappingCode = `
// Sector mapping for consistent filtering
const SECTOR_MAPPING = {
  'epcm': 'Engineering Procurement Construction Management',
  'epc': 'Engineering Procurement Construction Management',
  'contractor': 'Contractor',
  'judicial': 'Judicial',
  'global': 'Shared'
};

function mapAccordionSectorToPageSector(accordionSector) {
  return SECTOR_MAPPING[accordionSector] || accordionSector;
}

function mapPageSectorToAccordionSector(pageSector) {
  const reverseMapping = {
    'Engineering Procurement Construction Management': 'epcm',
    'Contractor': 'contractor',
    'Judicial': 'judicial',
    'Shared': 'global'
  };
  return reverseMapping[pageSector] || pageSector;
}
`;

// Update the transform function to handle sector mapping
const updatedTransformFunction = `
/**
 * Transform flat database sections into hierarchical accordion format
 * Fixed to handle sector mapping and missing pages
 */
async function transformSectionsToAccordionFormat(sections) {
  console.log('🔄 [ACCORDION_TRANSFORM] Starting FIXED transformation...');
  
  // Get all pages to create proper hierarchy
  console.log('🔍 [ACCORDION_TRANSFORM] Fetching pages from database...');
  const { data: pages, error: pagesError } = await supabase
    .from('pages')
    .select('*')
    .eq('is_active', true);
    
  if (pagesError) {
    console.error('❌ [ACCORDION_TRANSFORM] Error fetching pages:', pagesError);
    return sections.map(section => ({
      id: section.section_key || \\`section-\\${section.id}\\`,
      title: section.title || 'Untitled Section',
      sector: section.sector,
      display_order: section.display_order,
      links: [],
      subsections: {}
    }));
  }
  
  console.log(\\`✅ [ACCORDION_TRANSFORM] Successfully fetched \\${pages?.length || 0} pages\\`);
  
  const transformedSections = sections.map(section => {
    const sectionPrefix = section.section_key?.replace('accordion-button-', '');
    console.log(\\`🔄 [ACCORDION_TRANSFORM] Processing section: \\${section.title} (\\${sectionPrefix})\\`);
    
    // Handle special cases for subsection prefixes
    let actualPrefix = sectionPrefix;
    if (section.section_key.includes('-')) {
      actualPrefix = section.section_key.replace('accordion-button-', '');
    }
    
    // Get pages for this section using both direct prefix and parent relationships
    let sectionPages = [];
    
    // Direct prefix match
    const directPages = pages.filter(page => 
      page.page_prefix === actualPrefix
    );
    sectionPages.push(...directPages);
    
    // Also check for pages that might be children of this section
    const parentPages = pages.filter(page => 
      page.parent_page_id === actualPrefix
    );
    sectionPages.push(...parentPages);
    
    // Remove duplicates
    sectionPages = [...new Map(sectionPages.map(p => [p.page_id, p])).values()];
    
    console.log(\\`🔍 [ACCORDION_TRANSFORM] Found \\${sectionPages.length} pages for section \\${sectionPrefix}\\`);
    
    // Separate main pages from child pages
    const mainPages = sectionPages.filter(page => !page.parent_page_id);
    const childPages = sectionPages.filter(page => page.parent_page_id);
    
    // Add main pages as direct links
    const links = [];
    mainPages.forEach(page => {
      links.push({
        title: page.display_name || page.page_name || 'Untitled',
        url: page.page_path || \\`/\\${page.page_slug || page.page_name}\\` || '#'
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
    childrenByParent.forEach((children, parentId) => {
      const parentPage = sectionPages.find(p => p.page_id === parentId);
      if (parentPage) {
        const subsectionId = \\`subsection-\\${parentId}\\`;
        
        // Create subsection with parent as first link
        const subsection = {
          id: subsectionId,
          title: parentPage.display_name || parentPage.page_name || 'Subsection',
          links: [
            {
              title: parentPage.display_name || parentPage.page_name || 'Untitled',
              url: parentPage.page_path || \\`/\\${parentPage.page_slug || parentPage.page_name}\\` || '#'
            }
          ]
        };
        
        // Add child links
        children.forEach(child => {
          subsection.links.push({
            title: child.display_name || child.page_name || 'Untitled',
            url: child.page_path || \\`/\\${child.page_slug || child.page_name}\\` || '#'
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
      id: section.section_key || \\`section-\\${section.id}\\`,
      title: section.title || 'Untitled Section',
      sector: section.sector,
      display_order: section.display_order,
      links: links,
      subsections: subsections
    };
    
    const totalLinks = links.length + Object.values(subsections).reduce((sum, sub) => sum + sub.links.length, 0);
    console.log(\\`✅ [ACCORDION_TRANSFORM] Transformed "\\${section.title}" with \\${links.length} direct links and \\${Object.keys(subsections).length} subsections (\\${totalLinks} total links)\\`);
    return transformed;
  });
  
  // Sort by display_order
  transformedSections.sort((a, b) => (a.display_order || 999) - (b.display_order || 999));
  
  console.log('✅ [ACCORDION_TRANSFORM] FIXED transformation complete');
  return transformedSections;
}
`;

// Update the main route handler
const updatedMainRoute = `
/**
 * GET /api/accordion-sections
 * Get all accordion sections with optional filtering by sector and organization
 */
router.get('/', async (req, res) => {
  console.log('🔍 [ACCORDION_API] GET /api/accordion-sections called');
  console.log('🔍 [ACCORDION_API] Query params:', req.query);
  
  try {
    const { sector, organization_id, active_only = 'true' } = req.query;
    
    // Build query - exclude sectors that shouldn't appear as sections
    let query = supabase
      .from('accordion_sections')
      .select('*')
      .not('section_key', 'in', '("accordion-button-contractors","accordion-button-judicial")')
      .order('display_order');
    
    // Apply filters
    if (sector) {
      console.log(\\`🔍 [ACCORDION_API] Filtering by sector: \\${sector}\\`);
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
    
    console.log(\\`✅ [ACCORDION_API] Found \\${sections.length} accordion sections\\`);
    
    // Enhanced sector filtering with proper mapping
    let filteredSections = sections;
    
    if (organization_id === '90cd635a-380f-4586-a3b7-a09103b6df94') { // EPCM org ID
      console.log('🔍 [ACCORDION_API] EPCM organization detected - including global + epcm sectors');
      filteredSections = sections.filter(section => 
        section.sector === 'global' || section.sector === 'epcm' || section.sector === 'epc'
      );
    } else if (organization_id === '8965e2e0-47b3-47c4-b6a4-1157508430e1') { // Contractors
      console.log('🔍 [ACCORDION_API] Contractors organization detected');
      filteredSections = sections.filter(section => 
        section.sector === 'global' || section.sector === 'contractor'
      );
    } else if (organization_id === '02477804-5d5b-416f-9068-33db504807b8') { // Judicial
      console.log('🔍 [ACCORDION_API] Judicial organization detected');
      filteredSections = sections.filter(section => 
        section.sector === 'global' || section.sector === 'judicial'
      );
    } else {
      console.log('🔍 [ACCORDION_API] Default filtering - global sections only');
      filteredSections = sections.filter(section => 
        section.sector === 'global'
      );
    }
    
    console.log(\\`🔍 [ACCORDION_API] Filtered to \\${filteredSections.length} sections\\`);
    
    // Transform sections to accordion component format
    console.log('🔄 [ACCORDION_API] Transforming sections to accordion format...');
    const transformedSections = await transformSectionsToAccordionFormat(filteredSections);
    
    // Log section details for debugging
    console.log('📋 [ACCORDION_API] Sections being returned:');
    transformedSections.forEach((section, index) => {
      console.log(\\`   \\${index + 1}. \\${section.title} (\\${section.sector}) - Key: \\${section.id} - Order: \\${section.display_order} - Links: \\${section.links?.length || 0}\\`);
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
`;

// Apply the updates
let updatedContent = routesContent;

// Add sector mapping utility at the top
updatedContent = updatedContent.replace(
  'import express from \'express\';',
  'import express from \'express\';\n' + sectorMappingCode
);

// Update the transform function
updatedContent = updatedContent.replace(
  /\/\*\*\s*\n\s*\*\s*Transform flat database sections into hierarchical accordion format[\s\S]*?\*\/[\s\S]*?return transformedSections;/,
  updatedTransformFunction
);

// Update the main route handler
updatedContent = updatedContent.replace(
  /\/\*\*\s*\n\s*\*\s*GET \/api\/accordion-sections[\s\S]*?res\.json\(\{[\s\S]*?\}\);/,
  updatedMainRoute
);

// Write the updated file
fs.writeFileSync(routesPath, updatedContent);

console.log('✅ Accordion routes updated successfully!');
console.log('Changes applied:');
console.log('1. Added sector mapping utilities');
console.log('2. Fixed transform function to handle subsection prefixes');
console.log('3. Enhanced sector filtering logic');
console.log('4. Improved error handling and logging');
