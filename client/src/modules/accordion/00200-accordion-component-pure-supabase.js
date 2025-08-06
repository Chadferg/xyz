import React, { useEffect, useRef, useContext, useCallback, useState } from 'react'; 
import { AccordionContext, AccordionProvider } from './context/00200-accordion-context.js';
import { NavigateContext } from '@components/Layout';
import { transformLegacyUrl } from '@common/js/utils/00200-url-utils.js';
import { useLocation } from 'react-router-dom';
import { getSupabase } from '@common/js/auth/00175-supabase-client.js';
import sectorConfig from '@common/js/config/00200-sector-config.js';
import organizationConfig from '@common/js/config/00200-organization-config.js';

/**
 * Transform flat database sections into hierarchical accordion format
 * This is a clean, simple transformation without complex fallback logic
 */
const transformToHierarchy = (sections) => {
  console.log('[ACCORDION_TRANSFORM] Starting clean transformation with', sections?.length || 0, 'sections');
  
  if (!sections || sections.length === 0) {
    console.log('[ACCORDION_TRANSFORM] No sections to transform');
    return [];
  }

  // Group pages by section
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
        subsections: {}
      });
    }
    
    const sectionData = sectionMap.get(sectionKey);
    
    // Add pages as links if they exist
    if (section.pages && Array.isArray(section.pages)) {
      section.pages.forEach(page => {
        if (!page.parent_page_id) {
          // Direct link
          sectionData.links.push({
            title: page.display_name || page.page_name || 'Untitled',
            url: page.page_path || `/${page.page_name}` || '#'
          });
        } else {
          // This is a child page - create/update subsection
          const parentKey = page.parent_page_id;
          if (!sectionData.subsections[parentKey]) {
            // Find parent page info
            const parentPage = section.pages.find(p => p.page_id === parentKey);
            sectionData.subsections[parentKey] = {
              id: `subsection-${parentKey}`,
              title: parentPage ? (parentPage.display_name || parentPage.page_name) : 'Subsection',
              links: []
            };
          }
          
          sectionData.subsections[parentKey].links.push({
            title: page.display_name || page.page_name || 'Untitled',
            url: page.page_path || `/${page.page_name}` || '#'
          });
        }
      });
    }
  });

  // Convert map to array and sort
  const result = Array.from(sectionMap.values()).sort((a, b) => {
    return (a.display_order || 999) - (b.display_order || 999);
  });

  console.log('[ACCORDION_TRANSFORM] Transformation complete:', result.length, 'sections');
  return result;
};

const AccordionComponentInner = () => {
  const { state, dispatch } = useContext(AccordionContext);
  const navigate = useContext(NavigateContext);
  const location = useLocation();
  const accordionRef = useRef(null);
  const [accordionData, setAccordionData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeSector, setActiveSector] = useState(null);
  const [activeOrganization, setActiveOrganization] = useState(null);

  // Effect to close accordion when navigating to a new page
  useEffect(() => {
    console.log("[ACCORDION_NAV] Navigation detected, closing accordion | pathname:", location.pathname);
    dispatch({ type: 'CLOSE_MENU' });
  }, [location.pathname, dispatch]);

  // Effect to close accordion when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (accordionRef.current && !accordionRef.current.contains(event.target)) {
        console.log("[ACCORDION_CLICK] Click outside detected, closing accordion");
        dispatch({ type: 'CLOSE_MENU' });
      }
    };

    if (state.isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [state.isMenuOpen, dispatch]);

  // Load accordion data from Supabase
  const loadAccordionData = useCallback(async () => {
    try {
      console.log('[ACCORDION_SUPABASE] ========== LOADING FROM SUPABASE ==========');
      setLoading(true);
      setError(null);

      const supabase = await getSupabase();
      
      // Get current sector and organization for filtering
      const currentSector = sectorConfig.getActiveSector();
      const currentOrg = organizationConfig.getActiveOrganization();
      
      console.log('[ACCORDION_SUPABASE] Current filters:', {
        sector: currentSector?.[0]?.sector_name || 'none',
        organization: currentOrg?.[0]?.organization_name || 'none'
      });

      // Load accordion sections and pages separately (no foreign key relationship)
      console.log('[ACCORDION_SUPABASE] Loading sections and pages separately...');
      
      // Load accordion sections
      const { data: sections, error: sectionsError } = await supabase
        .from('accordion_sections')
        .select('*')
        .eq('is_active', true)
        .order('display_order');

      if (sectionsError) {
        console.error('[ACCORDION_SUPABASE] Error loading sections:', sectionsError);
        throw sectionsError;
      }

      // Load all pages
      const { data: pages, error: pagesError } = await supabase
        .from('pages')
        .select('*');

      if (pagesError) {
        console.error('[ACCORDION_SUPABASE] Error loading pages:', pagesError);
        throw pagesError;
      }

      console.log('[ACCORDION_SUPABASE] Raw sections loaded:', sections?.length || 0);
      console.log('[ACCORDION_SUPABASE] Raw pages loaded:', pages?.length || 0);

      // Manually associate pages with sections
      const sectionsWithPages = sections.map(section => {
        const sectionPrefix = section.section_key?.replace('accordion-button-', '');
        const relatedPages = pages.filter(page => {
          // Match pages that belong to this section
          return page.page_prefix === sectionPrefix || 
                 page.page_name?.startsWith(sectionPrefix) ||
                 page.page_id?.startsWith(sectionPrefix);
        });
        
        return {
          ...section,
          pages: relatedPages
        };
      });

      // Apply sector filtering after data loading
      const sectorName = currentSector?.[0]?.sector_name;
      let filteredSections = sectionsWithPages;
      
      if (sectorName && sectorName !== 'all') {
        // Include both global sections and sector-specific sections
        filteredSections = sectionsWithPages.filter(section => 
          section.sector === 'global' || section.sector === sectorName
        );
        console.log('[ACCORDION_SUPABASE] Filtered by sector:', sectorName, '| sections:', filteredSections.length);
      } else {
        // Default to global + epcm sections for EPCM organization
        filteredSections = sectionsWithPages.filter(section => 
          section.sector === 'global' || section.sector === 'epcm'
        );
        console.log('[ACCORDION_SUPABASE] Using default filter (global + epcm) | sections:', filteredSections.length);
      }

      console.log('[ACCORDION_SUPABASE] Final sections count:', filteredSections.length);
      
      if (filteredSections && filteredSections.length > 0) {
        console.log('[ACCORDION_SUPABASE] Sample section:', filteredSections[0]);
        
        // Transform to accordion format
        const transformedSections = transformToHierarchy(filteredSections);
        
        setAccordionData({ sections: transformedSections });
        console.log('[ACCORDION_SUPABASE] ✅ SUCCESS: Data loaded and transformed');
      } else {
        console.warn('[ACCORDION_SUPABASE] No sections found after filtering');
        setAccordionData({ sections: [] });
      }

    } catch (err) {
      console.error('[ACCORDION_SUPABASE] Error loading accordion data:', err);
      setError(err.message || 'Failed to load accordion data');
      setAccordionData({ sections: [] });
    } finally {
      setLoading(false);
    }
  }, [activeSector, activeOrganization]);

  // Initial load and reload on sector/organization changes
  useEffect(() => {
    loadAccordionData();
  }, [loadAccordionData]);

  // Monitor sector and organization changes
  useEffect(() => {
    const handleSectorChange = (event) => {
      console.log('[ACCORDION_SECTOR] Sector change detected:', event.detail);
      const newSector = sectorConfig.getActiveSector();
      setActiveSector(newSector);
    };

    const handleOrganizationChange = (event) => {
      console.log('[ACCORDION_ORG] Organization change detected:', event.detail);
      const newOrg = organizationConfig.getActiveOrganization();
      setActiveOrganization(newOrg);
    };

    // Add event listeners
    window.addEventListener('sectorChanged', handleSectorChange);
    window.addEventListener('organizationChanged', handleOrganizationChange);

    // Set initial values
    setActiveSector(sectorConfig.getActiveSector());
    setActiveOrganization(organizationConfig.getActiveOrganization());

    return () => {
      window.removeEventListener('sectorChanged', handleSectorChange);
      window.removeEventListener('organizationChanged', handleOrganizationChange);
    };
  }, []);

  const handleToggleMenu = useCallback(() => {
    console.log("[ACCORDION_TOGGLE] Menu toggle clicked | currentState:", state.isMenuOpen);
    dispatch({ type: 'TOGGLE_MENU' });
  }, [dispatch, state.isMenuOpen]);

  const handleSectionClick = useCallback((sectionId) => {
    console.log("[ACCORDION_SECTION] Section clicked | id:", sectionId);
    dispatch({ type: 'TOGGLE_SECTION', payload: sectionId });
  }, [dispatch]);

  const handleItemClick = useCallback((item) => {
    console.log("[ACCORDION_ITEM] Item clicked | item:", item);
    
    if (item.url && item.url !== '#') {
      const transformedUrl = transformLegacyUrl(item.url);
      console.log("[ACCORDION_ITEM] Navigating | original:", item.url, "| transformed:", transformedUrl);
      
      // Close the accordion when navigating
      dispatch({ type: 'CLOSE_MENU' });
      
      if (navigate) {
        navigate(transformedUrl);
      } else {
        window.location.href = transformedUrl;
      }
    } else {
      console.warn("[ACCORDION_ITEM] No valid URL for item:", item);
    }
  }, [navigate, dispatch]);

  // Loading state
  if (loading) {
    console.log("[ACCORDION_RENDER] Showing loading state");
    return (
      <div className="accordion-loading">
        <div className="loading-spinner"></div>
        <span>Loading menu...</span>
      </div>
    );
  }

  // Error state
  if (error) {
    console.log("[ACCORDION_RENDER] Showing error state:", error);
    return (
      <div className="accordion-error">
        <span>Error loading menu: {error}</span>
        <button onClick={loadAccordionData}>Retry</button>
      </div>
    );
  }

  // No data state
  if (!accordionData || !accordionData.sections || accordionData.sections.length === 0) {
    console.log("[ACCORDION_RENDER] No accordion data available");
    return (
      <div className="accordion-empty">
        <span>No menu items available</span>
      </div>
    );
  }

  console.log("[ACCORDION_RENDER] Rendering accordion | sections:", accordionData.sections.length, "| menuOpen:", state.isMenuOpen);

  return (
    <>
      {/* Menu Toggle Button */}
      <button 
        id="toggle-accordion"
        className={state.isMenuOpen ? 'active' : ''}
        onClick={handleToggleMenu}
        aria-label="Toggle navigation menu"
      >
        <span className="icon">☰</span>
      </button>

      {/* Accordion Menu Container */}
      <div className={`menu-container ${state.isMenuOpen ? 'visible' : ''}`} ref={accordionRef}>
        <div className="accordion-wrapper">
          <div className="accordion-container">
            <div className="accordion-menu">
              {accordionData.sections.map((section) => (
                <div key={section.id} className="accordion-section">
                  <button
                    className={`accordion-button ${
                      state.activeSections.has(section.id) ? 'selected' : ''
                    }`}
                    onClick={() => handleSectionClick(section.id)}
                    aria-expanded={state.activeSections.has(section.id)}
                  >
                    <span className="title">{section.title}</span>
                    <span className={`icon ${state.activeSections.has(section.id) ? 'expanded' : 'collapsed'}`}>
                    </span>
                  </button>
                  
                  <div 
                    className="accordion-content"
                    aria-hidden={!state.activeSections.has(section.id)}
                  >
                    <div className="links-container">
                      {section.links?.map((link, index) => (
                        <div key={index} className="accordion-link-container">
                          <a
                            href="#"
                            className="accordion-link"
                            onClick={(e) => {
                              e.preventDefault();
                              handleItemClick(link);
                            }}
                          >
                            {link.title}
                          </a>
                        </div>
                      ))}
                    </div>
                    
                    {/* Subsections */}
                    {section.subsections && Object.values(section.subsections).map((subsection) => (
                      <div key={subsection.id} className="accordion-subsection">
                        <button
                          className={`accordion-button ${
                            state.activeSections.has(subsection.id) ? 'selected' : ''
                          }`}
                          onClick={() => handleSectionClick(subsection.id)}
                          aria-expanded={state.activeSections.has(subsection.id)}
                        >
                          <span className="title">{subsection.title}</span>
                          <span className={`icon ${state.activeSections.has(subsection.id) ? 'expanded' : 'collapsed'}`}>
                          </span>
                        </button>
                        
                        <div 
                          className="accordion-content"
                          aria-hidden={!state.activeSections.has(subsection.id)}
                        >
                          <div className="links-container">
                            {subsection.links?.map((link, index) => (
                              <div key={index} className="accordion-link-container">
                                <a
                                  href="#"
                                  className="accordion-link"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    handleItemClick(link);
                                  }}
                                >
                                  {link.title}
                                </a>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

// Main component with provider
export const PureSupabaseAccordionComponent = () => {
  return (
    <AccordionProvider>
      <AccordionComponentInner />
    </AccordionProvider>
  );
};

export default PureSupabaseAccordionComponent;
