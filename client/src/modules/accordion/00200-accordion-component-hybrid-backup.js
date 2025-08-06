import React, { useEffect, useRef, useContext, useCallback, useState } from 'react'; 
import { AccordionManager } from './00200-accordion-manager.js';
import { AccordionContext, AccordionProvider } from './context/00200-accordion-context.js';
import { NavigateContext } from '@components/Layout'; // Import NavigateContext using new alias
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
    console.log("[ACCORDION_NAV] Navigation detected, closing accordion | pathname:", location.pathname);
    dispatch({ type: 'CLOSE_MENU' });
  }, [location.pathname, dispatch]); // Trigger when pathname changes

  // Effect to close accordion when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (accordionRef.current && !accordionRef.current.contains(event.target)) {
        console.log("[ACCORDION_CLICK] Click outside detected, closing accordion | target:", event.target.tagName);
        dispatch({ type: 'CLOSE_MENU' });
      }
    };

    // Add event listener when menu is open
    if (state.isMenuOpen) {
      console.log("[ACCORDION_CLICK] Adding click outside listener | menuOpen:", state.isMenuOpen);
      document.addEventListener('mousedown', handleClickOutside);
    }

    // Cleanup event listener
    return () => {
      if (state.isMenuOpen) {
        console.log("[ACCORDION_CLICK] Removing click outside listener");
      }
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [state.isMenuOpen, dispatch]);

  // Initialize accordion manager
  useEffect(() => {
    if (settingsManager && !accordionManager) {
      console.log("[ACCORDION_INIT] Initializing AccordionManager | settingsManager:", !!settingsManager, "| accordionManager:", !!accordionManager);
      const manager = new AccordionManager(settingsManager);
      setAccordionManager(manager);
      console.log("[ACCORDION_INIT] AccordionManager created successfully");
    } else {
      console.log("[ACCORDION_INIT] Skipping manager init | settingsManager:", !!settingsManager, "| accordionManager:", !!accordionManager);
    }
  }, [settingsManager, accordionManager]);

  // Load accordion data and monitor for sector/organization changes
  useEffect(() => {
    const loadAccordionData = async () => {
      try {
        console.log("[ACCORDION_LOAD] ========== LOADING ACCORDION DATA ==========");
        console.log("[ACCORDION_LOAD] Trigger - activeSector:", JSON.stringify(activeSector));
        console.log("[ACCORDION_LOAD] Trigger - activeOrganization:", JSON.stringify(activeOrganization));
        console.log("[ACCORDION_LOAD] Trigger - forceRefresh:", forceRefresh);
        console.log("[ACCORDION_LOAD] Timestamp:", new Date().toISOString());

        // PRIMARY: Always try to fetch from API first (this should return 53 sections)
        console.log("[ACCORDION_API] ========== ATTEMPTING API FETCH ==========");
        console.log("[ACCORDION_API] 🚀 CACHE BUSTER - This should appear if new code is loaded:", Date.now());
        try {
          console.log("[ACCORDION_API] Fetching sections from /api/accordion-sections");
          const response = await fetch('/api/accordion-sections', {
            cache: 'no-cache',
            headers: {
              'Cache-Control': 'no-cache',
              'Pragma': 'no-cache'
            }
          });
          console.log("[ACCORDION_API] Response status:", response.status, response.statusText);
          
          if (response.ok) {
            const responseData = await response.json();
            console.log("[ACCORDION_API] Raw API Response:", responseData);
            console.log("[ACCORDION_API] API Response analysis:", {
              hasData: !!responseData,
              hasSections: !!responseData.sections,
              sectionsCount: responseData.sections?.length || 0,
              responseKeys: Object.keys(responseData || {}),
              firstSection: responseData.sections?.[0] || null
            });
            
            if (responseData.sections && responseData.sections.length > 0) {
              const filteredSections = responseData.sections.filter(section => section.visible !== false);
              console.log("[ACCORDION_API] ✅ SUCCESS: Using API sections | total:", responseData.sections.length, "| filtered:", filteredSections.length);
              
              const data = { sections: filteredSections };
              setAccordionData(data);
              console.log("[ACCORDION_API] ========== API DATA LOADED SUCCESSFULLY - 53 SECTIONS ==========");
              return; // Exit early - API success
            } else {
              console.warn("[ACCORDION_API] ⚠️ API returned empty or invalid sections array");
            }
          } else {
            console.error("[ACCORDION_API] ❌ API request failed with status:", response.status, response.statusText);
          }
        } catch (apiError) {
          console.error("[ACCORDION_API] ❌ Error fetching from API:", apiError);
        }

        // SECONDARY: Use provided sections prop
        console.log("[ACCORDION_FALLBACK] ========== CHECKING PROPS SECTIONS ==========");
        if (sections && sections.length > 0) {
          console.log("[ACCORDION_FALLBACK] ✅ Using provided sections prop | count:", sections.length);
          const filteredSections = sections.filter(section => section.visible !== false);
          const data = { sections: filteredSections };
          setAccordionData(data);
          console.log("[ACCORDION_FALLBACK] ========== PROP DATA LOADED ==========");
          return; // Exit early - props success
        } else {
          console.log("[ACCORDION_FALLBACK] ❌ No valid sections prop available");
        }

        // TERTIARY: Use settings manager as final fallback (typically returns 4 default sections)
        console.log("[ACCORDION_SETTINGS] ========== USING SETTINGS MANAGER FALLBACK ==========");
        if (accordionManager && settingsManager) {
          console.log("[ACCORDION_SETTINGS] ⚠️ Using settings manager as final fallback (will return ~4 sections)");
          
          try {
            console.log("[ACCORDION_SETTINGS] Step 1: Initializing accordion manager");
            await accordionManager.initialize(navigate);
            console.log("[ACCORDION_SETTINGS] Step 1 complete: Manager initialized");
            
            console.log("[ACCORDION_SETTINGS] Step 2: Re-fetching pages from database");
            await settingsManager.fetchPagesFromDatabase();
            console.log("[ACCORDION_SETTINGS] Step 2 complete: Pages fetched");
            
            console.log("[ACCORDION_SETTINGS] Step 3: Force re-initializing settings manager");
            await settingsManager.initialize(true);
            console.log("[ACCORDION_SETTINGS] Step 3 complete: Settings manager re-initialized");
            
            console.log("[ACCORDION_SETTINGS] Step 4: Getting accordion sections from settings manager");
            const sectionsFromManager = await settingsManager.getAccordionSections();
            console.log("[ACCORDION_SETTINGS] Step 4 complete: Sections retrieved | count:", sectionsFromManager?.length || 0);
            
            if (!sectionsFromManager || sectionsFromManager.length === 0) {
              console.warn("[ACCORDION_SETTINGS] WARNING: No sections returned from settings manager");
            }
            
            const data = { sections: sectionsFromManager || [] };
            setAccordionData(data);
            console.log("[ACCORDION_SETTINGS] ========== SETTINGS MANAGER DATA LOADED (FALLBACK) ==========");
          } catch (error) {
            console.error("[ACCORDION_SETTINGS] Error with settings manager:", error);
            setAccordionData({ sections: [] });
          }
        } else {
          console.warn("[ACCORDION_LOAD] ❌ No data source available, setting empty sections");
          console.log("[ACCORDION_LOAD] Dependencies check:", {
            accordionManager: !!accordionManager,
            settingsManager: !!settingsManager,
            navigate: !!navigate
          });
          setAccordionData({ sections: [] });
        }
        
        console.log("[ACCORDION_LOAD] ========== ACCORDION DATA LOADING COMPLETE ==========");
      } catch (error) {
        console.error("[ACCORDION_ERROR] Critical error in loadAccordionData:", error);
        setAccordionData({ sections: [] });
      }
    };

    // Always attempt to load data, regardless of dependencies
    loadAccordionData();
  }, [accordionManager, settingsManager, navigate, activeSector, activeOrganization, sections, forceRefresh]);

  // Monitor sector and organization changes using event listeners
  useEffect(() => {
    const handleSectorChange = (event) => {
      console.log("[ACCORDION_SECTOR] ========== SECTOR CHANGE EVENT ==========");
      console.log("[ACCORDION_SECTOR] Event received | detail:", event.detail, "| timestamp:", new Date().toISOString());
      
      const currentSector = sectorConfig.getActiveSector();
      console.log("[ACCORDION_SECTOR] Current sector from config:", currentSector);
      console.log("[ACCORDION_SECTOR] Previous activeSector state:", activeSector);
      
      setActiveSector(currentSector);
      console.log("[ACCORDION_SECTOR] New activeSector state set");
      
      // Force refresh to trigger re-render
      const newRefreshCount = Date.now();
      console.log("[ACCORDION_SECTOR] Triggering force refresh | count:", newRefreshCount);
      setForceRefresh(newRefreshCount);
      
      console.log("[ACCORDION_SECTOR] ========== SECTOR CHANGE EVENT END ==========");
    };

    const handleOrganizationChange = (event) => {
      console.log("[ACCORDION_ORG] ========== ORGANIZATION CHANGE EVENT ==========");
      console.log("[ACCORDION_ORG] Event received | detail:", event.detail, "| timestamp:", new Date().toISOString());
      console.log("[ACCORDION_ORG] Previous activeOrganization state:", activeOrganization);
      
      const currentOrganization = organizationConfig.getActiveOrganization();
      console.log("[ACCORDION_ORG] Current organization from config:", currentOrganization);
      console.log("[ACCORDION_ORG] Organization config state:", {
        hasConfig: !!organizationConfig,
        hasGetActive: typeof organizationConfig.getActiveOrganization === 'function'
      });
      
      setActiveOrganization(currentOrganization);
      console.log("[ACCORDION_ORG] New activeOrganization state set");
      
      // Force refresh to trigger re-render
      const newRefreshCount = Date.now();
      console.log("[ACCORDION_ORG] Triggering force refresh | count:", newRefreshCount);
      setForceRefresh(newRefreshCount);
      
      console.log("[ACCORDION_ORG] ========== ORGANIZATION CHANGE EVENT END ==========");
    };

    // Add event listeners for configuration changes
    console.log("[ACCORDION_EVENTS] Adding event listeners for sector and organization changes");
    window.addEventListener('sectorChanged', handleSectorChange);
    window.addEventListener('organizationChanged', handleOrganizationChange);

    // Initial setup
    const currentSector = sectorConfig.getActiveSector();
    const currentOrganization = organizationConfig.getActiveOrganization();
    console.log("[ACCORDION_INIT] Initial setup | sector:", currentSector, "| organization:", currentOrganization);
    console.log("[ACCORDION_INIT] Config states:", {
      sectorConfig: !!sectorConfig,
      organizationConfig: !!organizationConfig,
      hasGetActiveSector: typeof sectorConfig.getActiveSector === 'function',
      hasGetActiveOrg: typeof organizationConfig.getActiveOrganization === 'function'
    });
    
    setActiveSector(currentSector);
    setActiveOrganization(currentOrganization);
    console.log("[ACCORDION_INIT] Initial states set");

    return () => {
      console.log("[ACCORDION_EVENTS] Removing event listeners for sector and organization changes");
      window.removeEventListener('sectorChanged', handleSectorChange);
      window.removeEventListener('organizationChanged', handleOrganizationChange);
    };
  }, []); // Empty dependency array since we're using event listeners

  // Additional effect to handle periodic checks for sector/organization changes
  // This serves as a fallback in case events don't fire properly
  useEffect(() => {
    console.log("[ACCORDION_PERIODIC] Starting periodic checks for config changes");
    
    const intervalId = setInterval(() => {
      const currentSector = sectorConfig.getActiveSector();
      const currentOrganization = organizationConfig.getActiveOrganization();
      
      // Check if sector has changed
      const sectorChanged = JSON.stringify(currentSector) !== JSON.stringify(activeSector);
      const orgChanged = JSON.stringify(currentOrganization) !== JSON.stringify(activeOrganization);
      
      if (sectorChanged) {
        console.log("[ACCORDION_PERIODIC] Sector change detected | from:", activeSector, "| to:", currentSector);
        setActiveSector(currentSector);
        setForceRefresh(Date.now());
      }
      
      if (orgChanged) {
        console.log("[ACCORDION_PERIODIC] Organization change detected | from:", activeOrganization, "| to:", currentOrganization);
        setActiveOrganization(currentOrganization);
        setForceRefresh(Date.now());
      }
      
      // Verbose logging every 10 seconds
      if (Date.now() % 10000 < 2000) {
        console.log("[ACCORDION_PERIODIC] Status check | sector:", currentSector, "| org:", currentOrganization, "| accordionData:", !!accordionData);
      }
    }, 2000); // Check every 2 seconds

    return () => {
      console.log("[ACCORDION_PERIODIC] Stopping periodic checks");
      clearInterval(intervalId);
    };
  }, [activeSector, activeOrganization, accordionData]);

  const handleToggleMenu = useCallback(() => {
    console.log("[ACCORDION_TOGGLE] Menu toggle clicked | currentState:", state.isMenuOpen);
    dispatch({ type: 'TOGGLE_MENU' });
  }, [dispatch, state.isMenuOpen]);

  const handleSectionClick = useCallback((sectionId) => {
    console.log("[ACCORDION_SECTION] Section clicked | id:", sectionId, "| currentlyActive:", state.activeSections.has(sectionId));
    dispatch({ type: 'TOGGLE_SECTION', payload: sectionId });
  }, [dispatch, state.activeSections]);

  const handleItemClick = useCallback((item) => {
    console.log("[ACCORDION_ITEM] Item clicked | item:", item, "| hasUrl:", !!item.url);
    
    if (item.url) {
      const transformedUrl = transformLegacyUrl(item.url);
      console.log("[ACCORDION_ITEM] Navigating | original:", item.url, "| transformed:", transformedUrl);
      
      // Close the accordion when navigating
      dispatch({ type: 'CLOSE_MENU' });
      console.log("[ACCORDION_ITEM] Menu closed for navigation");
      
      if (navigate) {
        console.log("[ACCORDION_ITEM] Using navigate function");
        navigate(transformedUrl);
      } else {
        console.warn("[ACCORDION_ITEM] Navigate function not available, using window.location");
        window.location.href = transformedUrl;
      }
    } else {
      console.warn("[ACCORDION_ITEM] No URL provided for item:", item);
    }
  }, [navigate, dispatch]);

  if (!accordionData) {
    console.log("[ACCORDION_RENDER] No accordion data, showing loading state | accordionData:", accordionData);
    return (
      <div className="accordion-loading">
        <div className="loading-spinner"></div>
        <span>Loading menu...</span>
      </div>
    );
  }

  console.log("[ACCORDION_RENDER] Rendering accordion | sections:", accordionData.sections?.length || 0, "| menuOpen:", state.isMenuOpen);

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
