import React, { useEffect, useRef, useContext, useCallback, useState } from 'react'; 
import { AccordionManager } from './00200-accordion-manager.js';
import { AccordionContext, AccordionProvider } from './context/00200-accordion-context.js';
import { NavigateContext } from '@layout'; // Import NavigateContext using new alias
import { transformLegacyUrl } from '@common/js/utils/00200-url-utils.js'; // Import transformLegacyUrl
import { useLocation } from 'react-router-dom'; // Import useLocation for navigation detection
import sectorConfig from '@common/js/config/00200-sector-config.js';
import organizationConfig from '@common/js/config/00200-organization-config.js';

const AccordionComponentInner = ({ settingsManager, sections }) => {
  const { state, dispatch } = useContext(AccordionContext);
  const navigate = useContext(NavigateContext);
  const location = useLocation(); // Hook to detect navigation changes
  const accordionRef = useRef(null); // Ref for the accordion container
  const [accordionManager, setAccordionManager] = useState(null);
  const [accordionData, setAccordionData] = useState(null);
  const [activeSector, setActiveSector] = useState(null);
  const [activeOrganization, setActiveOrganization] = useState(null);
  const [forceRefresh, setForceRefresh] = useState(0); // Add force refresh counter

  // Effect to close accordion when navigating to a new page
  useEffect(() => {
    console.log("[AccordionComponent] Navigation detected, closing accordion");
    dispatch({ type: 'CLOSE_MENU' });
  }, [location.pathname, dispatch]); // Trigger when pathname changes

  // Effect to close accordion when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (accordionRef.current && !accordionRef.current.contains(event.target)) {
        console.log("[AccordionComponent] Click outside detected, closing accordion");
        dispatch({ type: 'CLOSE_MENU' });
      }
    };

    // Add event listener when menu is open
    if (state.isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    // Cleanup event listener
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [state.isMenuOpen, dispatch]);

  // Initialize accordion manager
  useEffect(() => {
    if (settingsManager && !accordionManager) {
      console.log("[AccordionComponent] Initializing AccordionManager...");
      const manager = new AccordionManager(settingsManager);
      setAccordionManager(manager);
    }
  }, [settingsManager, accordionManager]);

  // Load accordion data and monitor for sector/organization changes
  useEffect(() => {
    // If sections are provided as props, use them directly
    if (sections && sections.length > 0) {
      console.log("[AccordionComponent] Using provided sections prop:", sections.length);
      const data = { sections: sections.filter(section => section.visible !== false) };
      setAccordionData(data);
      return;
    }

    if (accordionManager && settingsManager) {
      console.log("[AccordionComponent] ========== LOADING ACCORDION DATA ==========");
      console.log("[AccordionComponent] Trigger reason - activeSector changed:", JSON.stringify(activeSector));
      console.log("[AccordionComponent] Trigger reason - activeOrganization changed:", JSON.stringify(activeOrganization));
      console.log("[AccordionComponent] Timestamp:", new Date().toISOString());
      
      const loadAccordionData = async () => {
        try {
          console.log("[AccordionComponent] Step 1: Initializing accordion manager...");
          await accordionManager.initialize(navigate);
          
          console.log("[AccordionComponent] Step 2: Re-fetching pages from database...");
          await settingsManager.fetchPagesFromDatabase();
          
          console.log("[AccordionComponent] Step 3: Force re-initializing settings manager...");
          await settingsManager.initialize(true); // Force re-initialization
          
          console.log("[AccordionComponent] Step 4: Getting accordion sections from settings manager...");
          const sectionsFromManager = settingsManager.getAccordionSections();
          
          console.log("[AccordionComponent] Step 5: Processing accordion data...");
          const data = { sections: sectionsFromManager };
          console.log("[AccordionComponent] Accordion data loaded:", data);
          console.log("[AccordionComponent] Number of sections:", sectionsFromManager.length);
          console.log("[AccordionComponent] Section titles:", sectionsFromManager.map(s => s.title));
          
          console.log("[AccordionComponent] Step 6: Setting accordion data state...");
          setAccordionData(data);
          
          console.log("[AccordionComponent] ========== ACCORDION DATA LOADING COMPLETE ==========");
        } catch (error) {
          console.error("[AccordionComponent] ========== ERROR LOADING ACCORDION DATA ==========");
          console.error("[AccordionComponent] Error loading accordion data:", error);
          console.error("[AccordionComponent] Error stack:", error.stack);
        }
      };

      loadAccordionData();
    } else {
      console.log("[AccordionComponent] Skipping accordion data load - missing dependencies:");
      console.log("[AccordionComponent] - accordionManager:", !!accordionManager);
      console.log("[AccordionComponent] - settingsManager:", !!settingsManager);
    }
  }, [accordionManager, settingsManager, navigate, activeSector, activeOrganization, sections, forceRefresh]);

  // Monitor sector and organization changes using event listeners
  useEffect(() => {
    const handleSectorChange = (event) => {
      console.log("[AccordionComponent] ========== SECTOR CHANGE EVENT ==========");
      console.log("[AccordionComponent] Sector change event received:", event.detail);
      console.log("[AccordionComponent] Event timestamp:", new Date().toISOString());
      const currentSector = sectorConfig.getActiveSector();
      console.log("[AccordionComponent] Setting new activeSector:", currentSector);
      setActiveSector(currentSector);
      
      // Force refresh to trigger re-render
      console.log("[AccordionComponent] Triggering force refresh for sector change...");
      setForceRefresh(prev => prev + 1);
      
      console.log("[AccordionComponent] ========== SECTOR CHANGE EVENT END ==========");
    };

    const handleOrganizationChange = (event) => {
      console.log("[AccordionComponent] ========== ORGANIZATION CHANGE EVENT ==========");
      console.log("[AccordionComponent] Organization change event received:", event.detail);
      console.log("[AccordionComponent] Event timestamp:", new Date().toISOString());
      console.log("[AccordionComponent] Previous activeOrganization:", activeOrganization);
      
      const currentOrganization = organizationConfig.getActiveOrganization();
      console.log("[AccordionComponent] New organization from config:", currentOrganization);
      console.log("[AccordionComponent] Setting new activeOrganization state...");
      setActiveOrganization(currentOrganization);
      
      // Force refresh to trigger re-render
      console.log("[AccordionComponent] Triggering force refresh for organization change...");
      setForceRefresh(prev => prev + 1);
      
      console.log("[AccordionComponent] Organization state updated");
      console.log("[AccordionComponent] ========== ORGANIZATION CHANGE EVENT END ==========");
    };

    // Add event listeners for configuration changes
    console.log("[AccordionComponent] Adding event listeners for sector and organization changes");
    window.addEventListener('sectorChanged', handleSectorChange);
    window.addEventListener('organizationChanged', handleOrganizationChange);

    // Initial setup
    const currentSector = sectorConfig.getActiveSector();
    const currentOrganization = organizationConfig.getActiveOrganization();
    console.log("[AccordionComponent] Initial setup - sector:", currentSector);
    console.log("[AccordionComponent] Initial setup - organization:", currentOrganization);
    setActiveSector(currentSector);
    setActiveOrganization(currentOrganization);

    return () => {
      console.log("[AccordionComponent] Removing event listeners for sector and organization changes");
      window.removeEventListener('sectorChanged', handleSectorChange);
      window.removeEventListener('organizationChanged', handleOrganizationChange);
    };
  }, []); // Empty dependency array since we're using event listeners

  // Additional effect to handle periodic checks for sector/organization changes
  // This serves as a fallback in case events don't fire properly
  useEffect(() => {
    const intervalId = setInterval(() => {
      const currentSector = sectorConfig.getActiveSector();
      const currentOrganization = organizationConfig.getActiveOrganization();
      
      // Check if sector has changed
      const sectorChanged = JSON.stringify(currentSector) !== JSON.stringify(activeSector);
      const orgChanged = JSON.stringify(currentOrganization) !== JSON.stringify(activeOrganization);
      
      if (sectorChanged) {
        console.log("[AccordionComponent] Periodic check detected sector change:", currentSector);
        setActiveSector(currentSector);
      }
      
      if (orgChanged) {
        console.log("[AccordionComponent] Periodic check detected organization change:", currentOrganization);
        setActiveOrganization(currentOrganization);
      }
    }, 2000); // Check every 2 seconds

    return () => clearInterval(intervalId);
  }, [activeSector, activeOrganization]);

  const handleToggleMenu = useCallback(() => {
    console.log("[AccordionComponent] Toggle menu clicked");
    dispatch({ type: 'TOGGLE_MENU' });
  }, [dispatch]);

  const handleSectionClick = useCallback((sectionId) => {
    console.log("[AccordionComponent] Section clicked:", sectionId);
    dispatch({ type: 'TOGGLE_SECTION', payload: sectionId });
  }, [dispatch]);

  const handleItemClick = useCallback((item) => {
    console.log("[AccordionComponent] Item clicked:", item);
    
    if (item.url) {
      const transformedUrl = transformLegacyUrl(item.url);
      console.log("[AccordionComponent] Navigating to:", transformedUrl);
      
      // Close the accordion when navigating
      dispatch({ type: 'CLOSE_MENU' });
      
      if (navigate) {
        navigate(transformedUrl);
      } else {
        console.warn("[AccordionComponent] Navigate function not available");
        window.location.href = transformedUrl;
      }
    }
  }, [navigate, dispatch]);

  if (!accordionData) {
    return (
      <div className="accordion-loading">
        <div className="loading-spinner"></div>
        <span>Loading menu...</span>
      </div>
    );
  }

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
              {accordionData.sections?.filter(section => section && section.id).map((section) => (
                <div key={section.id} className="accordion-section">
                  <button
                    className={`accordion-button ${
                      state.activeSections.has(section.id) ? 'selected' : ''
                    }`}
                    onClick={() => handleSectionClick(section.id)}
                    aria-expanded={state.activeSections.has(section.id)}
                  >
                    <span className="title">{section.title || 'Untitled Section'}</span>
                    <span className={`icon ${state.activeSections.has(section.id) ? 'expanded' : 'collapsed'}`}>
                    </span>
                  </button>
                  
                  <div 
                    className="accordion-content"
                    aria-hidden={!state.activeSections.has(section.id)}
                  >
                    <div className="links-container">
                      {section.links?.filter(link => link && typeof link === 'object').map((link, index) => (
                        <div key={index} className="accordion-link-container">
                          <a
                            href="#"
                            className="accordion-link"
                            onClick={(e) => {
                              e.preventDefault();
                              handleItemClick(link);
                            }}
                          >
                            {link.title || 'Untitled Link'}
                          </a>
                        </div>
                      ))}
                    </div>
                    
                    {/* Subsections */}
                    {section.subsections && Object.values(section.subsections).filter(subsection => subsection && subsection.id).map((subsection) => (
                      <div key={subsection.id} className="accordion-subsection">
                        <button
                          className={`accordion-button ${
                            state.activeSections.has(subsection.id) ? 'selected' : ''
                          }`}
                          onClick={() => handleSectionClick(subsection.id)}
                          aria-expanded={state.activeSections.has(subsection.id)}
                        >
                          <span className="title">{subsection.title || 'Untitled Subsection'}</span>
                          <span className={`icon ${state.activeSections.has(subsection.id) ? 'expanded' : 'collapsed'}`}>
                          </span>
                        </button>
                        
                        <div 
                          className="accordion-content"
                          aria-hidden={!state.activeSections.has(subsection.id)}
                        >
                          <div className="links-container">
                            {subsection.links?.filter(link => link && typeof link === 'object').map((link, index) => (
                              <div key={index} className="accordion-link-container">
                                <a
                                  href="#"
                                  className="accordion-link"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    handleItemClick(link);
                                  }}
                                >
                                  {link.title || 'Untitled Link'}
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
export const AccordionComponent = ({ settingsManager, sections }) => {
  return (
    <AccordionProvider>
      <AccordionComponentInner settingsManager={settingsManager} sections={sections} />
    </AccordionProvider>
  );
};

export default AccordionComponent;
