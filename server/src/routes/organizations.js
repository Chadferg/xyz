import express from 'express';
import { 
    getOrganisations, 
    getActiveOrganisations, 
    getOrganisationsBySector,
    createOrganisation,
    updateOrganisation,
    deleteOrganisation
} from '../controllers/organizations.js';
import { getSupabaseClient } from '../utils/supabaseClient.js';

const router = express.Router();

// GET /api/organizations - Get all organizations
router.get('/', getOrganisations);

// GET /api/organizations/active - Get active organizations only
router.get('/active', getActiveOrganisations);

// GET /api/organizations/sector/:sectorId - Get organizations by sector
router.get('/sector/:sectorId', getOrganisationsBySector);

// GET /api/organizations/:id/pages - Get pages for organization
router.get('/:id/pages', async (req, res) => {
  try {
    const { id } = req.params;
    const supabase = getSupabaseClient();

    console.log(`Fetching pages for organization: ${id}`);

    // Fetch pages for the organization
    const { data: pages, error } = await supabase
      .from('pages')
      .select('*')
      .eq('organization_id', id)
      .order('page_prefix', { ascending: true });

    if (error) {
      console.error('Error fetching organization pages:', error);
      throw error;
    }

    console.log(`Found ${pages?.length || 0} pages for organization ${id}`);

    res.json({
      success: true,
      organization_id: id,
      pages: pages || [],
      total_pages: pages?.length || 0
    });

  } catch (error) {
    console.error('Error fetching organization pages:', error);
    res.status(500).json({ 
      error: 'Failed to fetch organization pages',
      message: error.message 
    });
  }
});

// GET /api/organizations/:id/sections - Get dynamic sections for organization
router.get('/:id/sections', async (req, res) => {
  try {
    const { id } = req.params;
    const { project, phase } = req.query;
    const supabase = getSupabaseClient();

    console.log(`Fetching sections for organization: ${id}, project: ${project}, phase: ${phase}`);

    // Use the new structured approach with accordion_structure view
    let query = supabase
      .from('accordion_structure')
      .select('*')
      .eq('organization_id', id);

    // Add project filter if provided
    if (project && project !== 'all') {
      query = query.eq('project_id', project);
    }

    // Add phase filter if provided  
    if (phase && phase !== 'all') {
      query = query.eq('phase_id', phase);
    }

    // Order by section and page display order
    query = query.order('section_display_order', { ascending: true })
                 .order('page_display_order', { ascending: true });

    const { data: accordionData, error } = await query;

    if (error) {
      console.error('Error fetching organization sections:', error);
      throw error;
    }

    console.log(`Found ${accordionData?.length || 0} accordion items for organization ${id}`);

    // Process accordion data into structured sections
    const sections = processAccordionStructure(accordionData);

    res.json({
      success: true,
      organization_id: id,
      project_id: project || null,
      phase_id: phase || null,
      sections: sections,
      total_items: accordionData?.length || 0
    });

  } catch (error) {
    console.error('Error fetching organization sections:', error);
    res.status(500).json({ 
      error: 'Failed to fetch organization sections',
      message: error.message 
    });
  }
});

// Process accordion structure data into client-ready format
function processAccordionStructure(accordionData) {
  if (!accordionData || accordionData.length === 0) {
    return [];
  }

  const sectionsMap = new Map();

  accordionData.forEach(item => {
    const sectionKey = item.section_key;
    
    // Get or create section
    if (!sectionsMap.has(sectionKey)) {
      sectionsMap.set(sectionKey, {
        id: `accordion-${sectionKey}`,
        title: item.section_name,
        description: item.section_description,
        icon: item.section_icon,
        section_key: sectionKey,
        links: [],
        subsections: [],
        order: item.section_display_order || 0,
        organization_id: item.organization_id,
        project_id: item.project_id,
        phase_id: item.phase_id
      });
    }

    const section = sectionsMap.get(sectionKey);

    // Add page if it exists
    if (item.page_id && item.page_name) {
      const pageItem = {
        id: `accordion-${item.page_slug}`,
        title: item.page_name,
        page_slug: item.page_slug,
        links: [`${item.page_slug}.html`],
        order: item.page_display_order || 0,
        page_id: item.page_id,
        organization_id: item.organization_id,
        project_id: item.project_id,
        phase_id: item.phase_id
      };

      if (item.is_subsection) {
        section.subsections.push(pageItem);
      } else {
        section.links.push(`${item.page_slug}.html`);
      }
    }
  });

  // Convert map to array and sort
  const sections = Array.from(sectionsMap.values());

  // Sort subsections within each section
  sections.forEach(section => {
    if (section.subsections.length > 0) {
      section.subsections.sort((a, b) => a.order - b.order);
    }
  });

  // Sort main sections - Home first, then by order
  sections.sort((a, b) => {
    if (a.title === 'Home') return -1;
    if (b.title === 'Home') return 1;
    return a.order - b.order;
  });

  return sections;
}

// Helper function to process pages into accordion sections
function processPagesSections(pages) {
  if (!pages || pages.length === 0) {
    return [];
  }

  const sections = [];
  const sectionMap = new Map();

  // Group pages by section logic
  pages.forEach(page => {
    if (page.display_order === null) {
      // Main accordion section (display_order = null)
      const section = {
        id: `accordion-${page.page_slug}`,
        title: page.page_name,
        page_slug: page.page_slug,
        links: [`${page.page_slug}.html`],
        subsections: [],
        order: 0, // Main sections get order 0
        page_id: page.id,
        organization_id: page.organization_id,
        project_id: page.project_id,
        phase_id: page.phase_id
      };
      
      sections.push(section);
      sectionMap.set(page.page_slug, section);
    } else {
      // Sub-page (display_order > 0) - find parent section or create default
      const parentSlug = findParentSection(page.page_slug);
      let parentSection = sectionMap.get(parentSlug);
      
      if (!parentSection) {
        // Create a default parent section if none exists
        parentSection = {
          id: `accordion-${parentSlug}`,
          title: formatSectionTitle(parentSlug),
          page_slug: parentSlug,
          links: [],
          subsections: [],
          order: 0,
          page_id: null,
          organization_id: page.organization_id,
          project_id: page.project_id,
          phase_id: page.phase_id
        };
        sections.push(parentSection);
        sectionMap.set(parentSlug, parentSection);
      }
      
      // Add as subsection
      parentSection.subsections.push({
        id: `accordion-${page.page_slug}`,
        title: page.page_name,
        page_slug: page.page_slug,
        links: [`${page.page_slug}.html`],
        order: page.display_order,
        page_id: page.id,
        organization_id: page.organization_id,
        project_id: page.project_id,
        phase_id: page.phase_id
      });
    }
  });

  // Sort sections and subsections
  sections.forEach(section => {
    if (section.subsections.length > 0) {
      section.subsections.sort((a, b) => a.order - b.order);
    }
  });

  // Sort main sections - Home first, then alphabetically
  sections.sort((a, b) => {
    if (a.title === 'Home') return -1;
    if (b.title === 'Home') return 1;
    return a.title.localeCompare(b.title);
  });

  return sections;
}

// Helper function to find parent section from page slug
function findParentSection(pageSlug) {
  // Extract prefix from page slug (e.g., "00300-construction" -> "00300")
  const match = pageSlug.match(/^(\d{5})/);
  if (match) {
    const prefix = match[1];
    
    // Map prefixes to section names
    const prefixMap = {
      '00100': 'home',
      '00102': 'administration', 
      '00200': 'commercial',
      '00300': 'construction',
      '00400': 'contracts',
      '00800': 'design',
      '00872': 'developer',
      '00875': 'directors',
      '00900': 'document-control',
      '02050': 'information-technology'
    };
    
    return prefixMap[prefix] || `section-${prefix}`;
  }
  
  return 'general';
}

// Helper function to format section title
function formatSectionTitle(slug) {
  return slug
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

// POST /api/organizations - Create new organisation
router.post('/', createOrganisation);

// PUT /api/organizations/:id - Update organisation
router.put('/:id', updateOrganisation);

// DELETE /api/organizations/:id - Delete organisation
router.delete('/:id', deleteOrganisation);

export default router;
