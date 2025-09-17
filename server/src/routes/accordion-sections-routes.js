import express from 'express';
import supabase from '../config/supabase.js';
import collaborationRouter from './accordion-collaboration-routes.js';

const router = express.Router();

// Mount collaboration routes
router.use('/collaborations', collaborationRouter);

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
  
  const transformedSections = await Promise.all(sections.map(async (section) => {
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
      // Separate children with active parents from orphaned children (inactive parents)
      const childrenByParent = new Map();
      const orphanedChildren = [];
      
      childPages.forEach(child => {
        const parentId = child.parent_page_id;
        // Check if parent exists and is active in current section
        const parentPage = allSectionPages.find(p => p.page_id === parentId);
        
        if (parentPage && parentPage.is_active !== false) {
          // Parent exists and is active - group normally
          if (!childrenByParent.has(parentId)) {
            childrenByParent.set(parentId, []);
          }
          childrenByParent.get(parentId).push(child);
        } else {
          // Parent doesn't exist in current section or is inactive - treat as orphaned
          orphanedChildren.push(child);
        }
      });
      
      // Create subsections for parents that have children
      const subsections = {};
      
      // Process children - create subsections only for meaningful pages
      // For Directors section, create individual subsections for each Director role
      // For other sections, create subsections for pages with children
      const allChildren = [...Array.from(childrenByParent.values()).flat(), ...orphanedChildren];
      
      // Filter out standard links that shouldn't have their own subsections
      const meaningfulChildren = allChildren.filter(child => 
        child.page_name !== 'Documents' && 
        child.page_name !== 'Email Management' && 
        child.page_name !== 'Email Mgmt'
      );
      
      meaningfulChildren.forEach(child => {
        const subsectionId = `subsection-${child.page_id}`;
        const subsection = {
          id: subsectionId,
          title: child.display_name || child.page_name || 'Untitled',
          links: [
            {
              title: child.display_name || child.page_name || 'Untitled',
              url: child.page_path || `/${child.page_slug || child.page_name}` || '#'
            }
          ]
        };
        
        // Add standard links (Documents, Email Management) for this page
        // Find standard links that belong to this specific page by prefix
        const childPrefix = child.page_prefix;
        const standardLinks = pages.filter(page => 
          page.page_prefix === childPrefix && 
          (page.page_name === 'Documents' || page.page_name === 'Email Management' || page.page_name === 'Email Mgmt')
        );
        
        standardLinks.forEach(standardLink => {
          subsection.links.push({
            title: standardLink.display_name || standardLink.page_name || 'Untitled',
            url: standardLink.page_path || `/${standardLink.page_slug || standardLink.page_name}` || '#'
          });
        });
        
        subsections[subsectionId] = subsection;
      });
      
      // Remove parent pages from main links since they're now subsections
      // Only for children with active parents
      childrenByParent.forEach((children, parentId) => {
        const parentPage = allSectionPages.find(p => p.page_id === parentId);
        if (parentPage && parentPage.is_active !== false) {
          const parentTitle = parentPage.display_name || parentPage.page_name;
          const linkIndex = links.findIndex(link => link.title === parentTitle);
          if (linkIndex !== -1) {
            links.splice(linkIndex, 1);
          }
        }
      });
      
      
      // Process virtual child sections from hierarchy table
      // Only create virtual subsections if we don't already have regular subsections
      // This prevents duplicate structures like duplicate Directors sections
      const { data: allSectionsForHierarchy, error: allSectionsError } = await supabase
        .from('accordion_sections')
        .select('*')
        .eq('is_active', true);
      
      if (allSectionsError) {
        console.error('❌ [ACCORDION_TRANSFORM] Error fetching all sections for hierarchy:', allSectionsError);
      }
      
      // CRITICAL FIX: Only process virtual sections if we have no regular subsections
      // This prevents duplicate Director-style structures and ensures clean hierarchy
      if (Object.keys(subsections).length === 0) {
        console.log(`🔍 [ACCORDION_TRANSFORM] No regular subsections found for ${section.title}, checking for virtual sections...`);
        
        for (const childRel of childSections) {
          const childSection = allSectionsForHierarchy?.find(s => s.section_key === childRel.child_section_key);
          if (childSection && childSection.is_virtual) {
            const childPrefix = childSection.section_key?.replace('accordion-button-', '');
            const childPages = pages.filter(page => 
              page.page_prefix === childPrefix || page.parent_page_id === pages.find(p => p.page_prefix === childPrefix)?.page_id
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
              console.log(`✅ [ACCORDION_TRANSFORM] Created virtual subsection: ${childSection.title}`);
            }
          }
        }
      } else {
        console.log(`🔍 [ACCORDION_TRANSFORM] Found ${Object.keys(subsections).length} regular subsections for ${section.title}, skipping virtual sections to prevent duplicates`);
      }
      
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
  }));
  
  // Filter to only include level 0 sections (main buttons)
  const mainSections = transformedSections.filter(section => 
    sections.find(s => s.section_key === section.id)?.hierarchy_level === 0
  );
  
  // Sort by display_order (ensure numeric sorting)
  mainSections.sort((a, b) => {
    const orderA = parseInt(a.display_order) || 999;
    const orderB = parseInt(b.display_order) || 999;
    return orderA - orderB;
  });
  
  console.log('✅ [ACCORDION_TRANSFORM] HIERARCHY-AWARE transformation complete');
  return mainSections;
}

// ==================== TEMPLATE-BASED ORGANIZATION MANAGEMENT ====================

// Master template - current EPCM sections (your working implementation)
const MASTER_TEMPLATE = [
  {
    id: 'accordion-button-00100',
    title: 'Home',
    display_order: 100,
    sector: 'global',
    links: [
      { title: 'Home', url: '/' }
    ],
    subsections: {}
  },
  {
    id: 'accordion-button-00102',
    title: 'Administration',
    display_order: 102,
    sector: 'global',
    links: [
      { title: 'Administration', url: '/administration' },
      { title: 'Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' },
      { title: 'Timesheet Management', url: '/timesheet' },
      { title: 'Travel Arrangements', url: '/travel-arrangements' }
    ],
    subsections: {}
  },
  {
    id: 'accordion-button-00300',
    title: 'Construction',
    display_order: 300,
    sector: 'global',
    links: [
      { title: 'Construction', url: '/construction' },
      { title: 'Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' }
    ],
    subsections: {}
  },
  {
    id: 'accordion-button-00400',
    title: 'Contracts',
    display_order: 400,
    sector: 'global',
    links: [
      { title: 'Contracts', url: '/contracts' },
      { title: 'Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' }
    ],
    subsections: {
      'subsection-00425': {
        id: 'subsection-00425',
        title: 'Contracts Pre-Award',
        links: [
          { title: 'Contracts Pre-Award', url: '/contracts-pre-award' },
          { title: 'Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      },
      'subsection-00435': {
        id: 'subsection-00435',
        title: 'Contracts Post-Award',
        links: [
          { title: 'Contracts Post-Award', url: '/contracts-post-award' },
          { title: 'Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      }
    }
  },
  {
    id: 'accordion-button-00800',
    title: 'Design',
    display_order: 800,
    sector: 'global',
    links: [
      { title: 'Design', url: '/design' },
      { title: 'Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' }
    ],
    subsections: {
      'subsection-00825': {
        id: 'subsection-00825',
        title: 'Architectural',
        links: [
          { title: 'Architectural', url: '/architectural' },
          { title: 'Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      },
      'subsection-00835': {
        id: 'subsection-00835',
        title: 'Chemical Engineering',
        links: [
          { title: 'Chemical Engineering', url: '/chemical-engineering' },
          { title: 'Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      },
      'subsection-00850': {
        id: 'subsection-00850',
        title: 'Civil Engineering',
        links: [
          { title: 'Civil Engineering', url: '/civil-engineering' },
          { title: 'Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      },
      'subsection-00860': {
        id: 'subsection-00860',
        title: 'Electrical Engineering',
        links: [
          { title: 'Electrical Engineering', url: '/electrical-engineering' },
          { title: 'Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      },
      'subsection-00870': {
        id: 'subsection-00870',
        title: 'Mechanical Engineering',
        links: [
          { title: 'Mechanical Engineering', url: '/mechanical-engineering' },
          { title: 'Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      },
      'subsection-00871': {
        id: 'subsection-00871',
        title: 'Process Engineering',
        links: [
          { title: 'Process Engineering', url: '/process-engineering' },
          { title: 'Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      }
    }
  },
  {
    id: 'accordion-button-00872',
    title: 'Developer',
    display_order: 872,
    sector: 'global',
    links: [
      { title: 'Developer', url: '/developer' },
      { title: 'Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' }
    ],
    subsections: {
      'subsection-00875': {
        id: 'subsection-00875',
        title: 'Sales',
        links: [
          { title: 'Sales', url: '/sales' },
          { title: 'Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      },
      'subsection-00877': {
        id: 'subsection-00877',
        title: 'Sundry',
        links: [
          { title: 'Sundry', url: '/sundry' },
          { title: 'Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      }
    }
  },
  {
    id: 'accordion-button-00876',
    title: 'Directors',
    display_order: 876,
    sector: 'global',
    links: [],
    subsections: {
      'subsection-00880': {
        id: 'subsection-00880',
        title: 'Board of Directors',
        links: [
          { title: 'Board of Directors', url: '/board-of-directors' },
          { title: 'Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      },
      'subsection-00882': {
        id: 'subsection-00882',
        title: 'Director Construction',
        links: [
          { title: 'Director Construction', url: '/director-construction' },
          { title: 'Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      },
      'subsection-00883': {
        id: 'subsection-00883',
        title: 'Director Contracts',
        links: [
          { title: 'Director Contracts', url: '/director-contracts' },
          { title: 'Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      },
      'subsection-00884': {
        id: 'subsection-00884',
        title: 'Director Engineering',
        links: [
          { title: 'Director Engineering', url: '/director-engineering' },
          { title: 'Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      },
      'subsection-00889': {
        id: 'subsection-00889',
        title: 'Director Finance',
        links: [
          { title: 'Director Finance', url: '/director-finance' },
          { title: 'Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      },
      'subsection-00885': {
        id: 'subsection-00885',
        title: 'Director HSE',
        links: [
          { title: 'Director HSE', url: '/director-hse' },
          { title: 'Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      },
      'subsection-00886': {
        id: 'subsection-00886',
        title: 'Director Logistics',
        links: [
          { title: 'Director Logistics', url: '/director-logistics' },
          { title: 'Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      },
      'subsection-00888': {
        id: 'subsection-00888',
        title: 'Director Procurement',
        links: [
          { title: 'Director Procurement', url: '/director-procurement' },
          { title: 'Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      },
      'subsection-00895': {
        id: 'subsection-00895',
        title: 'Director Project',
        links: [
          { title: 'Director Project', url: '/director-project' },
          { title: 'Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      },
      'subsection-00890': {
        id: 'subsection-00890',
        title: 'Director Projects',
        links: [
          { title: 'Director Projects', url: '/director-projects' },
          { title: 'Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      }
    }
  },
  {
    id: 'accordion-button-00900',
    title: 'Document Control',
    display_order: 900,
    sector: 'global',
    links: [
      { title: 'Document Control', url: '/document-control' },
      { title: 'Document Approval', url: '/01300-document-approval' },
      { title: 'Document Version Management', url: '/document-version-management' },
      { title: 'Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' }
    ],
    subsections: {}
  },
  {
    id: 'accordion-button-01000',
    title: 'Environmental',
    display_order: 1000,
    sector: 'global',
    links: [
      { title: 'Environmental', url: '/environmental' },
      { title: 'Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' }
    ],
    subsections: {}
  },
  {
    id: 'accordion-button-01100',
    title: 'Ethics',
    display_order: 1100,
    sector: 'global',
    links: [
      { title: 'Ethics', url: '/ethics' },
      { title: 'Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' }
    ],
    subsections: {}
  },
{
  id: 'accordion-button-01200',
  title: 'Finance',
  display_order: 1200,
  sector: 'global',
  links: [
    { title: 'Finance', url: '/finance' },
    { title: 'Documents', url: '/all-documents' },
    { title: 'Email Management', url: '/email-management' },
    { title: 'Financial Dashboard', url: '/financial-dashboard' },
    { title: 'Financial Management', url: '/financial-management' },
    { title: 'Petty Cash Management', url: '/petty-cash' }
  ],
  subsections: {}
},
{
  id: 'accordion-button-02400',
  title: 'Safety',
  display_order: 2400,
  sector: 'global',
  links: [
    { title: 'Safety', url: '/safety' },
    { title: 'Inspections', url: '/inspections' },
    { title: 'Contractor Vetting', url: '/contractor-vetting' },
    { title: 'Documents', url: '/all-documents' },
    { title: 'Email Management', url: '/email-management' }
  ],
  subsections: {}
},
  {
    id: 'accordion-button-01300',
    title: 'Governance',
    display_order: 1300,
    sector: 'global',
    links: [
      { title: 'Governance', url: '/governance' },
      { title: 'Form Creation', url: '/form-creation' },
      { title: 'Approval Workflow Builder', url: '/01300-approval-workflow-builder' },
      { title: 'Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' }
    ],
    subsections: {}
  },
  {
    id: 'accordion-button-01400',
    title: 'Health',
    display_order: 1400,
    sector: 'global',
    links: [
      { title: 'Health', url: '/health' },
      { title: 'Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' }
    ],
    subsections: {}
  },
  {
    id: 'accordion-button-01500',
    title: 'Human Resources',
    display_order: 1500,
    sector: 'global',
    links: [
      { title: 'Human Resources', url: '/01500-human-resources' },
      { title: 'CV Processing', url: '/cv-processing' },
      { title: 'Final Onboarding', url: '/01500-human-resources#final-onboarding' },
      { title: 'Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' }
    ],
    subsections: {}
  },
  {
    id: 'accordion-button-01600',
    title: 'Local Content',
    display_order: 1600,
    sector: 'global',
    links: [
      { title: 'Local Content', url: '/local-content' },
      { title: 'Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' }
    ],
    subsections: {}
  },
  {
    id: 'accordion-button-01700',
    title: 'Logistics',
    display_order: 1700,
    sector: 'global',
    links: [
      { title: 'Logistics', url: '/logistics' },
      { title: 'Logistics Tracking', url: '/logistics-tracking' },
      { title: 'Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' }
    ],
    subsections: {}
  },
  {
    id: 'accordion-button-01800',
    title: 'Operations',
    display_order: 1800,
    sector: 'global',
    links: [
      { title: 'Operations', url: '/operations' },
      { title: 'Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' },
      { title: 'Stock Management', url: '/stock-management' },
      { title: 'Maintenance Management', url: '/maintenance-management' },
      { title: 'Fuel & Lubricants Management', url: '/fuel-lubricants-management' }
    ],
    subsections: {}
  },
  {
    id: 'accordion-button-01850',
    title: 'Other Parties',
    display_order: 1850,
    sector: 'global',
    links: [
      { title: 'Other Parties', url: '/other-parties' },
      { title: 'Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' }
    ],
    subsections: {}
  },
  {
    id: 'accordion-button-01900',
    title: 'Procurement',
    display_order: 1900,
    sector: 'global',
    links: [
      { title: 'Procurement', url: '/procurement' },
      { title: 'Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' },
      { title: 'Supplier Directory', url: '/supplier-directory' },
      {
        title: 'Procurement Platform',
        url: 'https://construct-ai-platform.onrender.com',
        description: 'Enterprise Procurement Platform (E-Signature & Document Management)',
        icon: 'shopping_cart',
        isExternal: true,
        requiredPermissions: ['procurement_read'],
        sector: 'procurement',
        page_prefix: '01900',
        highlight: true,
        target: '_blank',
        secureAccess: true
      },
      {
        title: 'Scope of Work Generation',
        url: '/scope-of-work',
        icon: 'assignment',
        requiredPermissions: ['procurement_write'],
        sector: 'procurement',
        page_prefix: '01900'
      }
    ],
    subsections: {}
  },
  {
    id: 'accordion-button-02000',
    title: 'Project Controls',
    display_order: 2000,
    sector: 'global',
    links: [
      { title: 'Project Controls', url: '/project-controls' },
      { title: 'Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' }
    ],
    subsections: {
      'subsection-02025': {
        id: 'subsection-02025',
        title: 'Quantity Surveying',
        links: [
          { title: 'Quantity Surveying', url: '/quantity-surveying' },
          { title: 'Drawing Management', url: '/drawing-measurements' },
          { title: 'Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      },
      'subsection-02035': {
        id: 'subsection-02035',
        title: 'Scheduling',
        links: [
          { title: 'Scheduling', url: '/scheduling' },
          { title: 'Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      }
    }
  },
  {
    id: 'accordion-button-02050',
    title: 'Information Technology',
    display_order: 1550,
    sector: 'global',
    links: [
      { title: 'Information Technology', url: '/information-technology' },
      { title: 'Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' }
    ],
    subsections: {
      'subsection-02051': {
        id: 'subsection-02051',
        title: 'Developer settings',
        links: [
          { title: 'Chatbot management', url: '/chatbot-management' },
          { title: 'Contributor hub', url: '/contributor-hub' },
          { title: 'UI settings', url: '/ui-settings' },
          { title: 'Modal Management', url: '/modal-management' },
          { title: 'Accordion Management', url: '/accordion-management' },
          { title: 'Prompts Management', url: '/information-technology/prompts-management' },
          { title: 'Voice Call Management', url: '/information-technology/voice-call-management' },
          { title: 'Pages Management', url: '/pages/02050-page-management' }
        ]
      },
      'subsection-02052': {
        id: 'subsection-02052',
        title: 'User settings',
        links: [
          { title: 'Password reset', url: '/password-reset' },
          { title: 'Pages', url: '/pages' },
          { title: 'UserManagement', url: '/user-management' },
          { title: 'User signup', url: '/user-signup' },
          { title: 'External API Configuration', url: '/information-technology/external-api-settings' }
        ]
      }
    }
  },
  {
    id: 'accordion-button-02075',
    title: 'Inspection',
    display_order: 1575,
    sector: 'global',
    links: [
      { title: 'Inspection', url: '/inspection' },
      { title: 'Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' }
    ],
    subsections: {}
  },
  {
    id: 'accordion-button-02100',
    title: 'Public Relations',
    display_order: 2100,
    sector: 'global',
    links: [
      { title: 'Public Relations', url: '/public-relations' },
      { title: 'Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' }
    ],
    subsections: {}
  },
  {
    id: 'accordion-button-02200',
    title: 'Quality Assurance',
    display_order: 2200,
    sector: 'global',
    links: [
      { title: 'Quality Assurance', url: '/quality-assurance' },
      { title: 'Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' }
    ],
    subsections: {}
  },
  {
    id: 'accordion-button-02250',
    title: 'Quality Control',
    display_order: 2250,
    sector: 'global',
    links: [
      { title: 'Quality Control', url: '/quality-control' },
      { title: 'Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' }
    ],
    subsections: {}
  },
  {
    id: 'accordion-button-02400',
    title: 'Safety',
    display_order: 2400,
    sector: 'global',
    links: [
      { title: 'Safety', url: '/safety' },
      { title: 'Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' },
      { title: 'Inspections', url: '/inspections' },
      { title: 'Contractor Vetting', url: '/contractor-vetting' }
    ],
    subsections: {}
  },
  {
    id: 'accordion-button-02500',
    title: 'Security',
    display_order: 2500,
    sector: 'global',
    links: [
      { title: 'Security', url: '/security' },
      { title: 'Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' }
    ],
    subsections: {}
  },
  {
    id: 'accordion-button-03000',
    title: 'Landscaping',
    display_order: 1585,
    sector: 'global',
    links: [
      { title: 'Landscaping', url: '/landscaping' },
      { title: 'Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' }
    ],
    subsections: {}
  }
];

// Template variations for different organization types
const TEMPLATE_VARIATIONS = {
  'minimal': [
    {
      id: 'accordion-button-00100',
      title: 'Home',
      display_order: 100,
      sector: 'global',
      links: [
        { title: 'Home', url: '/' },
        { title: 'Documents', url: '/all-documents' },
        { title: 'Email Management', url: '/email-management' }
      ],
      subsections: {}
    },
    {
      id: 'accordion-button-00900',
      title: 'Document Control',
      display_order: 900,
      sector: 'global',
      links: [
        { title: 'Document Control', url: '/document-control' },
        { title: 'Documents', url: '/all-documents' },
        { title: 'Email Management', url: '/email-management' }
      ],
      subsections: {}
    }
  ],
  
  'contractor': [
    {
      id: 'accordion-button-00100',
      title: 'Home',
      display_order: 100,
      sector: 'global',
      links: [
        { title: 'Home', url: '/' },
        { title: 'Documents', url: '/all-documents' },
        { title: 'Email Management', url: '/email-management' }
      ],
      subsections: {}
    },
    {
      id: 'accordion-button-00300',
      title: 'Construction',
      display_order: 300,
      sector: 'global',
      links: [
        { title: 'Construction', url: '/construction' },
        { title: 'Documents', url: '/all-documents' },
        { title: 'Email Management', url: '/email-management' }
      ],
      subsections: {}
    },
    {
      id: 'accordion-button-00900',
      title: 'Document Control',
      display_order: 900,
      sector: 'global',
      links: [
        { title: 'Document Control', url: '/document-control' },
        { title: 'Documents', url: '/all-documents' },
        { title: 'Email Management', url: '/email-management' }
      ],
      subsections: {}
    },
    {
      id: 'accordion-button-01700',
      title: 'Logistics',
      display_order: 1700,
      sector: 'global',
      links: [
        { title: 'Logistics', url: '/logistics' },
        { title: 'Documents', url: '/all-documents' },
        { title: 'Email Management', url: '/email-management' }
      ],
      subsections: {}
    },
    {
      id: 'accordion-button-01900',
      title: 'Procurement',
      display_order: 1900,
      sector: 'global',
      links: [
        { title: 'Procurement', url: '/procurement' },
        { title: 'Documents', url: '/all-documents' },
        { title: 'Email Management', url: '/email-management' },
        { title: 'Supplier Directory', url: '/supplier-directory' }
      ],
      subsections: {}
    },
    {
      id: 'accordion-button-02400',
      title: 'Safety',
      display_order: 2400,
      sector: 'global',
      links: [
        { title: 'Safety', url: '/safety' },
        { title: 'Documents', url: '/all-documents' },
        { title: 'Email Management', url: '/email-management' }
      ],
      subsections: {}
    }
  ],
  
  'judicial': [
    {
      id: 'accordion-button-00100',
      title: 'Home',
      display_order: 100,
      sector: 'global',
      links: [
        { title: 'Home', url: '/' },
        { title: 'Documents', url: '/all-documents' },
        { title: 'Email Management', url: '/email-management' }
      ],
      subsections: {}
    },
    {
      id: 'accordion-button-01100',
      title: 'Ethics',
      display_order: 1100,
      sector: 'global',
      links: [
        { title: 'Ethics', url: '/ethics' },
        { title: 'Documents', url: '/all-documents' },
        { title: 'Email Management', url: '/email-management' }
      ],
      subsections: {}
    },
    {
      id: 'accordion-button-01300',
      title: 'Governance',
      display_order: 1300,
      sector: 'global',
      links: [
        { title: 'Governance', url: '/governance' },
        { title: 'Documents', url: '/all-documents' },
        { title: 'Email Management', url: '/email-management' }
      ],
      subsections: {}
    },
    {
      id: 'accordion-button-00900',
      title: 'Document Control',
      display_order: 900,
      sector: 'global',
      links: [
        { title: 'Document Control', url: '/document-control' },
        { title: 'Documents', url: '/all-documents' },
        { title: 'Email Management', url: '/email-management' }
      ],
      subsections: {}
    }
  ]
};

// Organization template assignments
const ORGANIZATION_TEMPLATES = {
  // EPCM organizations use master template
  'Organizations - EPCM': 'master',
  '90cd635a-380f-4586-a3b7-a09103b6df94': 'master',

  // Force default org context to master (added for local/dev defaults)
  'Default Organization': 'master',
  'org-default-uuid': 'master',
  
  // Shared organizations use minimal template
  'Organizations - Shared': 'minimal',
  '02477804-5d5b-416f-9068-33db504807b9': 'minimal',
  
  // Contractors use contractor template
  'Organizations - Contractors': 'contractor',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1': 'contractor',
  
  // Judicial organizations use judicial template
  'Organizations - Judicial': 'judicial',
  '02477804-5d5b-416f-9068-33db504807b8': 'judicial'
};

// Template inheritance hierarchy
const TEMPLATE_INHERITANCE = {
  'master': ['minimal'],
  'contractor': ['minimal'],
  'judicial': ['minimal']
};

/**
 * Get appropriate template for organization
 * Adds explicit diagnostics so we can see why a given org resolves to a template.
 */
const getOrganizationTemplate = (organizationId, organizationName) => {
  console.log('🧭 [ACCORDION_TEMPLATE_RESOLVER] Resolving template for:', { organizationId, organizationName });

  // Check by organization ID first
  if (organizationId && ORGANIZATION_TEMPLATES[organizationId]) {
    const t = ORGANIZATION_TEMPLATES[organizationId];
    console.log('🧭 [ACCORDION_TEMPLATE_RESOLVER] Matched by ID:', organizationId, '->', t);
    return t;
  }
  
  // Check by organization name
  if (organizationName && ORGANIZATION_TEMPLATES[organizationName]) {
    const t = ORGANIZATION_TEMPLATES[organizationName];
    console.log('🧭 [ACCORDION_TEMPLATE_RESOLVER] Matched by Name:', organizationName, '->', t);
    return t;
  }

  // No explicit mapping matched -> default
  const defaultTemplate = 'master';
  console.log('🧭 [ACCORDION_TEMPLATE_RESOLVER] No mapping found. Using default:', defaultTemplate);
  return defaultTemplate;
};

// Get template sections with inheritance
const getTemplateSections = (templateName) => {
  // Start with base templates from inheritance hierarchy
  const templatesToApply = [...(TEMPLATE_INHERITANCE[templateName] || []), templateName];
  
  let finalSections = [];
  const sectionIds = new Set();
  
  // Apply templates in order (later ones override earlier ones)
  templatesToApply.forEach(template => {
    let templateSections = [];
    
    switch (template) {
      case 'master':
        templateSections = MASTER_TEMPLATE;
        break;
      case 'minimal':
        templateSections = TEMPLATE_VARIATIONS.minimal || [];
        break;
      case 'contractor':
        templateSections = TEMPLATE_VARIATIONS.contractor || [];
        break;
      case 'judicial':
        templateSections = TEMPLATE_VARIATIONS.judicial || [];
        break;
      default:
        templateSections = TEMPLATE_VARIATIONS.minimal || [];
    }
    
    // Merge sections (later templates override earlier ones)
    templateSections.forEach(section => {
      if (sectionIds.has(section.id)) {
        // Replace existing section
        const existingIndex = finalSections.findIndex(s => s.id === section.id);
        if (existingIndex !== -1) {
          finalSections[existingIndex] = section;
        }
      } else {
        // Add new section
        finalSections.push(section);
        sectionIds.add(section.id);
      }
    });
  });
  
  // Sort by display_order (ensure numeric sorting)
  return finalSections.sort((a, b) => {
    const orderA = parseInt(a.display_order) || 999;
    const orderB = parseInt(b.display_order) || 999;
    return orderA - orderB;
  });
};

/**
 * GET /api/accordion-template-mappings
 * Return current organization-to-template mappings
 */
router.get('/template-mappings', async (req, res) => {
  console.log('🔍 [ACCORDION_TEMPLATE_MAPPINGS] GET /api/accordion-template-mappings called');
  
  try {
    // For now, return the current hardcoded mappings
    // In a real implementation, this would come from a database
    const mappings = ORGANIZATION_TEMPLATES;
    
    res.json({
      success: true,
      mappings: mappings
    });
    
  } catch (error) {
    console.error('❌ [ACCORDION_TEMPLATE_MAPPINGS] Error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

/**
 * POST /api/accordion-template-mappings
 * Update organization-to-template mapping
 */
router.post('/template-mappings', async (req, res) => {
  console.log('🔍 [ACCORDION_TEMPLATE_MAPPINGS] POST /api/accordion-template-mappings called');
  console.log('🔍 [ACCORDION_TEMPLATE_MAPPINGS] Request body:', req.body);
  
  try {
    const { organization_id, template_name } = req.body;
    
    if (!organization_id || !template_name) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: organization_id and template_name'
      });
    }
    
    // Validate template name
    const validTemplates = ['master', 'minimal', 'contractor', 'judicial'];
    if (!validTemplates.includes(template_name)) {
      return res.status(400).json({
        success: false,
        message: `Invalid template name. Must be one of: ${validTemplates.join(', ')}`
      });
    }
    
    // Update the mapping (in a real implementation, this would update the database)
    ORGANIZATION_TEMPLATES[organization_id] = template_name;
    
    console.log('✅ [ACCORDION_TEMPLATE_MAPPINGS] Updated mapping:', {
      organization_id,
      template_name
    });
    
    res.json({
      success: true,
      message: 'Template mapping updated successfully',
      mapping: {
        organization_id,
        template_name
      }
    });
    
  } catch (error) {
    console.error('❌ [ACCORDION_TEMPLATE_MAPPINGS] Error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

/**
 * GET /api/organizations
 * Return list of organizations for template management
 */
router.get('/organizations', async (req, res) => {
  console.log('🔍 [ORGANIZATIONS] GET /api/organizations called');
  
  try {
    // Fetch organizations from database with Supabase configuration
    const { data: organizations, error } = await supabase
      .from('organizations')
      .select('id, name, is_active, supabase_url, supabase_anon_key, supabase_service_key')
      .eq('is_active', true);
    
    if (error) {
      throw new Error(`Database error: ${error.message}`);
    }
    
    // Transform to expected format
    const formattedOrganizations = organizations.map(org => ({
      organization_id: org.id,
      organization_name: org.name,
      organization_type: org.name.includes('EPCM') ? 'EPCM' : 
                       org.name.includes('Shared') ? 'Shared' :
                       org.name.includes('Contractors') ? 'Contractor' :
                       org.name.includes('Judicial') ? 'Judicial' : 'Other',
      supabase_url: org.supabase_url,
      supabase_anon_key: org.supabase_anon_key,
      supabase_service_key: org.supabase_service_key,
      is_active: org.is_active
    }));
    
    res.json({
      success: true,
      organizations: formattedOrganizations
    });
    
  } catch (error) {
    console.error('❌ [ORGANIZATIONS] Error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

/**
 * GET /api/organizations/:id/database-config
 * Return database configuration for a specific organization
 */
router.get('/organizations/:id/database-config', async (req, res) => {
  console.log('🔍 [ORGANIZATIONS] GET /api/organizations/:id/database-config called');
  console.log('🔍 [ORGANIZATIONS] Organization ID:', req.params.id);
  
  try {
    const { id } = req.params;
    
    // Fetch organization database configuration from database
    const { data: organization, error } = await supabase
      .from('organizations')
      .select('id, name, supabase_url, supabase_anon_key, supabase_service_key')
      .eq('id', id)
      .single();
    
    if (error) {
      throw new Error(`Database error: ${error.message}`);
    }
    
    if (!organization) {
      return res.status(404).json({
        success: false,
        message: 'Organization not found'
      });
    }
    
    res.json({
      success: true,
      organization_id: organization.id,
      organization_name: organization.name,
      supabase_url: organization.supabase_url,
      supabase_anon_key: organization.supabase_anon_key,
      supabase_service_key: organization.supabase_service_key
    });
    
  } catch (error) {
    console.error('❌ [ORGANIZATIONS] Error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

/**
 * GET /api/accordion-sections
 * Return template-based accordion structure with collaboration support
 */
router.get('/', async (req, res) => {
  console.log('🔍 [ACCORDION_TEMPLATE] GET /api/accordion-sections called - using template structure with collaboration');
  console.log('🔍 [ACCORDION_TEMPLATE] Query params:', req.query);
  
  try {
    const { sector, organization_id, organization_name, active_only = 'true' } = req.query;
    
    // Get organization info from query params or headers
    const orgId = organization_id || req.headers['x-organization-id'];
    const orgName = organization_name || req.headers['x-organization-name'];
    
    console.log('🔍 [ACCORDION_TEMPLATE] Organization info:', {
      id: orgId,
      name: orgName,
      headerId: req.headers['x-organization-id'],
      headerName: req.headers['x-organization-name']
    });

    // Extra diagnostics: what mappings exist and which one would match
    try {
      const keys = Object.keys(ORGANIZATION_TEMPLATES);
      console.log('🧭 [ACCORDION_TEMPLATE_DIAG] Known mapping keys:', keys);
      if (orgId) {
        console.log('🧭 [ACCORDION_TEMPLATE_DIAG] Direct ID mapping exists?', !!ORGANIZATION_TEMPLATES[orgId]);
      }
      if (orgName) {
        console.log('🧭 [ACCORDION_TEMPLATE_DIAG] Direct Name mapping exists?', !!ORGANIZATION_TEMPLATES[orgName]);
      }
    } catch (e) {
      console.warn('🧭 [ACCORDION_TEMPLATE_DIAG] Failed to list mappings:', e);
    }
    
    // Get appropriate template for organization
    const templateName = getOrganizationTemplate(orgId, orgName);
    console.log('🔍 [ACCORDION_TEMPLATE] Using template:', templateName);
    
    // Get sections for template
    const templateSections = getTemplateSections(templateName);
    
    // If organization has collaborations, fetch and merge collaborative sections
    let finalSections = templateSections;
    if (orgId) {
      const { data: collaborations, error } = await supabase
        .from('organization_collaborations')
        .select('*')
        .or(`primary_organization_id.eq.${orgId},collaborating_organization_id.eq.${orgId}`)
        .eq('is_active', true);
      
      if (!error && collaborations && collaborations.length > 0) {
        console.log('🔍 [ACCORDION_TEMPLATE] Found collaborations:', collaborations.length);
        
        // For each collaboration, fetch the collaborating organization's template
        for (const collaboration of collaborations) {
          const isPrimaryOrg = collaboration.primary_organization_id === orgId;
          const collaboratingOrgId = isPrimaryOrg 
            ? collaboration.collaborating_organization_id 
            : collaboration.primary_organization_id;
          
          const collaboratingTemplateName = getOrganizationTemplate(collaboratingOrgId, null);
          const collaboratingSections = getTemplateSections(collaboratingTemplateName);
          
          // Filter sections based on shared_sections in collaboration
          const sharedSections = collaboration.shared_sections || [];
          const filteredCollaboratingSections = collaboratingSections.filter(section => {
            // Extract section ID from section key (e.g., 'accordion-button-00300' -> '00300')
            const sectionId = section.id.replace('accordion-button-', '');
            return sharedSections.includes(sectionId);
          });
          
          // Apply page precedence logic
          const pagePrecedence = collaboration.page_precedence || 'host';
          const shouldCollaboratorTakePrecedence = pagePrecedence === 'collaborator';
          const isCollaboratingOrg = !isPrimaryOrg;
          
          if (shouldCollaboratorTakePrecedence && isCollaboratingOrg) {
            // Collaborator pages take precedence - replace host sections with collaborator sections
            filteredCollaboratingSections.forEach(collabSection => {
              const existingIndex = finalSections.findIndex(hostSection => hostSection.id === collabSection.id);
              if (existingIndex >= 0) {
                // Replace host section with collaborator section
                finalSections[existingIndex] = collabSection;
              } else {
                // Add new section from collaborator
                finalSections.push(collabSection);
              }
            });
          } else {
            // Host pages take precedence or collaborator is primary org - merge normally
            finalSections = [...finalSections, ...filteredCollaboratingSections];
          }
        }
        
        // Remove duplicates and sort
        const sectionIds = new Set();
        finalSections = finalSections.filter(section => {
          if (sectionIds.has(section.id)) {
            return false;
          }
          sectionIds.add(section.id);
          return true;
        }).sort((a, b) => {
          const orderA = parseInt(a.display_order) || 999;
          const orderB = parseInt(b.display_order) || 999;
          return orderA - orderB;
        });
      }
    }
    
    // Log section details for debugging
    console.log('📋 [ACCORDION_TEMPLATE] Sections being returned:');
    finalSections.forEach((section, index) => {
      console.log(`   ${index + 1}. ${section.title} (${section.sector}) - Key: ${section.id} - Order: ${section.display_order} - Links: ${section.links?.length || 0}`);
    });
    
    res.json({
      success: true,
      sections: finalSections,
      total: finalSections.length,
      template_used: templateName,
      organization: {
        id: orgId,
        name: orgName
      },
      filters_applied: {
        sector: sector || 'none',
        organization_id: orgId || 'none',
        organization_name: orgName || 'none',
        active_only: active_only === 'true'
      }
    });
    
  } catch (error) {
    console.error('❌ [ACCORDION_TEMPLATE] Unexpected error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

export default router;
