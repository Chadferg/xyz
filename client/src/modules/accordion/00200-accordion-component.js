import React, { useEffect, useRef, useContext, useCallback, useState } from 'react'; 
import { AccordionContext, AccordionProvider } from './context/00200-accordion-context.js';
import { NavigateContext } from '@components/Layout';
import { transformLegacyUrl } from '@common/js/utils/00200-url-utils.js';
import { useLocation } from 'react-router-dom';
import sectorConfig from '@common/js/config/00200-sector-config.js';
import organizationConfig from '@common/js/config/00200-organization-config.js';
import databaseContextManager from '@common/js/database/DatabaseContextManager.js';
import settingsManager from '@common/js/ui/00200-ui-display-settings.js';

/**
 * Transform template-based sections - no transformation needed as they come pre-formatted
 */
const transformToHierarchy = (sections) => {
  console.log('[ACCORDION_TRANSFORM] Processing template-based sections:', sections?.length || 0);
  
  if (!sections || sections.length === 0) {
    console.log('[ACCORDION_TRANSFORM] No sections to transform');
    return [];
  }

  // Template sections come pre-formatted from the server, just ensure proper numeric sorting
  const result = sections.sort((a, b) => {
    const orderA = parseInt(a.display_order) || 999;
    const orderB = parseInt(b.display_order) || 999;
    return orderA - orderB;
  });
  
  console.log('[ACCORDION_TRANSFORM] Template transformation complete:', result.length, 'sections');
  return result;
};

const AccordionComponentInner = () => {
  const { state, dispatch } = useContext(AccordionContext);
  const navigate = useContext(NavigateContext);
  
  // Safe location hook with fallback for when not in Router context
  let location;
  try {
    location = useLocation();
  } catch (error) {
    console.warn("[ACCORDION_ROUTER] useLocation() called outside Router context, using fallback");
    location = { pathname: '/' };
  }
  
  const accordionRef = useRef(null);
  const [accordionData, setAccordionData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeSector, setActiveSector] = useState(null);
  const [activeOrganization, setActiveOrganization] = useState(null);

  // Effect to close accordion when navigating to a new page
  useEffect(() => {
    if (location && location.pathname) {
      console.log("[ACCORDION_NAV] Navigation detected, closing accordion | pathname:", location.pathname);
      dispatch({ type: 'CLOSE_MENU' });
    }
  }, [location?.pathname, dispatch]);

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

  // Load accordion data - TEMPLATE-BASED APPROACH WITH COLLABORATION SUPPORT
  const loadAccordionData = useCallback(async () => {
    try {
      console.log('[ACCORDION_TEMPLATE] ========== LOADING TEMPLATE-BASED STRUCTURE WITH COLLABORATION ==========');
      setLoading(true);
      setError(null);
      console.log('[ACCORDION_DEBUG] Window origin:', window.location.origin);
      console.log('[ACCORDION_DEBUG] settingsManager initialized?', typeof settingsManager?.getAccordionSections === 'function');

      // Ensure configurations are initialized
      let sectorInitSuccess = false;
      let orgInitSuccess = false;
      
      try {
        if (!sectorConfig.isApiInitialized) {
          console.log('[ACCORDION_TEMPLATE] Initializing sector config...');
          await sectorConfig.initialize();
        }
        sectorInitSuccess = sectorConfig.isApiInitialized;
      } catch (error) {
        console.warn('[ACCORDION_TEMPLATE] Sector config initialization failed:', error);
        sectorInitSuccess = false;
      }
      
      try {
        if (!organizationConfig.isInitialized) {
          console.log('[ACCORDION_TEMPLATE] Initializing organization config...');
          await organizationConfig.initialize();
        }
        orgInitSuccess = organizationConfig.isInitialized;
      } catch (error) {
        console.warn('[ACCORDION_TEMPLATE] Organization config initialization failed:', error);
        orgInitSuccess = false;
      }

      // Get current sector and organization for filtering
      const currentSector = sectorConfig.getActiveSector();
      const currentOrg = organizationConfig.getActiveOrganization();
      
      const sectorName = currentSector?.[0]?.sector_name;
      const organizationId = currentOrg?.[0]?.organization_id;
      const organizationName = currentOrg?.[0]?.organization_name;

      console.log('[ACCORDION_TEMPLATE] Current context:', {
        sector: sectorName || 'none',
        organizationId: organizationId || 'none',
        organizationName: organizationName || 'none',
        sectorInitSuccess,
        orgInitSuccess
      });

      // Use relative URL for API calls - webpack dev server will proxy to port 3060
      const apiUrl = new URL('/api/accordion-sections', window.location.origin);
      if (sectorName) apiUrl.searchParams.append('sector', sectorName);
      if (organizationId) apiUrl.searchParams.append('organization_id', organizationId);
      if (organizationName) apiUrl.searchParams.append('organization_name', organizationName);
      apiUrl.searchParams.append('active_only', 'true');

      console.log('[ACCORDION_TEMPLATE] Fetching from:', apiUrl.toString());
      console.log('[ACCORDION_DEBUG] Request headers:', {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'x-organization-id': organizationId || '',
        'x-organization-name': organizationName || ''
      });

      // Add timeout and proper headers
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

      const response = await fetch(apiUrl, {
        signal: controller.signal,
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'x-organization-id': organizationId || '',
          'x-organization-name': organizationName || ''
        }
      }).catch(err => {
        console.error('[ACCORDION_DEBUG] Primary fetch threw before response:', err);
        throw err;
      });
      
      clearTimeout(timeoutId);

      if (!response.ok) {
        console.error('[ACCORDION_DEBUG] Primary fetch not OK:', response.status, response.statusText);
        const text = await response.text().catch(() => '<no body>');
        console.error('[ACCORDION_DEBUG] Primary fetch body:', text.slice(0, 1000));
        throw new Error(`API request failed with status ${response.status}: ${response.statusText}`);
      }

      const data = await response.json().catch(err => {
        console.error('[ACCORDION_DEBUG] Failed to parse JSON from primary response:', err);
        throw err;
      });
      console.log('[ACCORDION_DEBUG] Primary fetch success payload meta:', {
        success: data?.success,
        sectionsCount: Array.isArray(data?.sections) ? data.sections.length : 'n/a',
        template_used: data?.template_used
      });
      
      if (!data.success) {
        throw new Error(data.message || 'API returned unsuccessful response');
      }

      console.log('[ACCORDION_TEMPLATE] Received sections:', data.sections?.length || 0);
      console.log('[ACCORDION_TEMPLATE] Template used:', data.template_used);
      
      // If no sections received, use full default sections from SERVER master template (not client)
      if (!data.sections || data.sections.length === 0) {
        console.warn('[ACCORDION_FALLBACK] Primary returned 0 sections. Attempting SERVER default (no org) fetch...');
        // Fallback to generic fetch (no org filters) to get server MASTER template
        const genericUrl = new URL('/api/accordion-sections', window.location.origin);
        console.log('[ACCORDION_FALLBACK] Generic URL:', genericUrl.toString());
        const genericResp = await fetch(genericUrl.toString(), { headers: { 'Accept': 'application/json' }})
          .catch(err => {
            console.error('[ACCORDION_FALLBACK] Generic fetch threw before response:', err);
            throw err;
          });
        if (genericResp.ok) {
          const raw = await genericResp.clone().text().catch(() => '<no body>');
          console.log('[ACCORDION_FALLBACK] Generic response body (first 1k):', raw.slice(0, 1000));
          const genericData = await genericResp.json().catch(err => {
            console.error('[ACCORDION_FALLBACK] Failed to parse JSON for generic fallback:', err);
            throw err;
          });
          console.log('[ACCORDION_FALLBACK] Generic payload meta:', {
            success: genericData?.success,
            sectionsCount: Array.isArray(genericData?.sections) ? genericData.sections.length : 'n/a',
            template_used: genericData?.template_used
          });
          if (genericData.success && Array.isArray(genericData.sections) && genericData.sections.length > 0) {
            const sortedGeneric = genericData.sections.sort((a, b) => (parseInt(a.display_order)||999)-(parseInt(b.display_order)||999));
            setAccordionData({ sections: sortedGeneric });
            setLoading(false);
            console.log('[ACCORDION_FALLBACK] ✅ SERVER default template applied as fallback');
            return;
          } else {
            console.warn('[ACCORDION_FALLBACK] Generic fetch returned empty/invalid sections. Proceeding to client default.');
          }
        } else {
          console.warn('[ACCORDION_FALLBACK] Generic fetch not OK:', genericResp.status, genericResp.statusText);
        }
        // Final fallback: use client defaults
        console.log('[ACCORDION_FALLBACK] Using client defaults as last resort');
        try {
          const fullDefault = settingsManager.getAccordionSections();
          console.log('[ACCORDION_FALLBACK] Client defaults count:', Array.isArray(fullDefault) ? fullDefault.length : 'n/a');
          setAccordionData({ sections: fullDefault.map((s, i) => ({
            id: s.id || `default-${i}`,
            title: s.title,
            display_order: (i + 1) * 100,
            links: s.links || [],
            subsections: s.subsections || {}
          })) });
          setLoading(false);
          console.log('[ACCORDION_FALLBACK] ✅ Client defaults applied');
        } catch(clientErr) {
          console.error('[ACCORDION_FALLBACK] Failed to apply client defaults:', clientErr);
        }
        return;
      }
      
      // Template sections come pre-formatted, just sort them with proper numeric sorting
      const sortedSections = data.sections.sort((a, b) => {
        const orderA = parseInt(a.display_order) || 999;
        const orderB = parseInt(b.display_order) || 999;
        return orderA - orderB;
      });
      
      setAccordionData({ sections: sortedSections });
      console.log('[ACCORDION_TEMPLATE] ✅ SUCCESS: Data loaded from template-based API');

    } catch (err) {
      console.error('[ACCORDION_TEMPLATE] Error loading template-based accordion data:', err);
      setError(err.message || 'Failed to load accordion data');
      console.log('[ACCORDION_DEBUG] Entering error fallback path');
      
      // Prefer SERVER master template as error fallback
      try {
        const genericUrl = new URL('/api/accordion-sections', window.location.origin);
        console.log('[ACCORDION_DEBUG] Error fallback generic URL:', genericUrl.toString());
        const genericResp = await fetch(genericUrl.toString(), { headers: { 'Accept': 'application/json' }})
          .catch(thr => {
            console.error('[ACCORDION_DEBUG] Error fallback fetch threw before response:', thr);
            throw thr;
          });
        if (genericResp.ok) {
          const raw = await genericResp.clone().text().catch(() => '<no body>');
          console.log('[ACCORDION_DEBUG] Error fallback generic response body (first 1k):', raw.slice(0, 1000));
          const genericData = await genericResp.json().catch(jerr => {
            console.error('[ACCORDION_DEBUG] Error fallback JSON parse failed:', jerr);
            throw jerr;
          });
          console.log('[ACCORDION_DEBUG] Error fallback payload meta:', {
            success: genericData?.success,
            sectionsCount: Array.isArray(genericData?.sections) ? genericData.sections.length : 'n/a',
            template_used: genericData?.template_used
          });
          if (genericData.success && Array.isArray(genericData.sections) && genericData.sections.length > 0) {
            const sorted = genericData.sections.sort((a, b) => (parseInt(a.display_order)||999)-(parseInt(b.display_order)||999));
            setAccordionData({ sections: sorted });
            console.log('[ACCORDION_DEBUG] ✅ Error fallback applied SERVER default template:', sorted.length, 'sections');
          } else {
            throw new Error('Server default template response invalid in error path');
          }
        } else {
          throw new Error(`Server default fetch failed in error path: ${genericResp.status}`);
        }
      } catch(fallbackErr) {
        console.warn('[ACCORDION_DEBUG] Server default fetch failed in error path, using emergency fallback');
        // Skip settingsManager completely and use hardcoded fallback since API is down
        const emergencyFallback = [
          {
            id: 'accordion-button-00100',
            title: 'Home',
            display_order: 100,
            links: [
              { title: 'Home', url: '/', id: 'home-link' }
            ],
            subsections: {}
          },
          {
            id: 'accordion-button-00102',
            title: 'Administration',
            display_order: 200,
            links: [
              { title: 'Administration', url: '/administration', id: 'admin-link' }
            ],
            subsections: {}
          },
          {
            id: 'accordion-button-00400',
            title: 'Contracts',
            display_order: 400,
            links: [
              { title: 'Contracts', url: '/contracts', id: 'contracts-link' }
            ],
            subsections: {
              'accordion-button-00435': {
                id: 'accordion-button-00435',
                title: 'Post-award',
                visible: true,
                optionId: 502,
                links: [
                  { title: 'Post-award', url: '/00435-contracts-post-award.html', id: 'post-award-link' }
                ],
                subsections: {}
              }
            }
          }
        ];
        setAccordionData({ sections: emergencyFallback });
        console.log('[ACCORDION_DEBUG] ✅ Emergency fallback applied with', emergencyFallback.length, 'sections');
      }
      console.log('[ACCORDION_DEBUG] ⚠️ Completed error fallback path');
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
    console.log("[ACCORDION_ITEM] ========== ITEM CLICK START ==========");
    console.log("[ACCORDION_ITEM] Item clicked | item:", JSON.stringify(item, null, 2));
    console.log("[ACCORDION_ITEM] Current window location BEFORE navigation:", {
      href: window.location.href,
      pathname: window.location.pathname,
      hash: window.location.hash
    });
    console.log("[ACCORDION_ITEM] Navigate function available:", typeof navigate === 'function');
    console.log("[ACCORDION_ITEM] Router type: HashRouter");
    
    if (item.url && item.url !== '#') {
      // Skip transformation if URL is already a clean path (starts with /)
      const finalUrl = item.url.startsWith('/') ? item.url : transformLegacyUrl(item.url);
      console.log("[ACCORDION_ITEM] URL transformation | original:", item.url, "| final:", finalUrl);
      console.log("[ACCORDION_ITEM] Final URL starts with /:", finalUrl.startsWith('/'));
      console.log("[ACCORDION_ITEM] Final URL contains #:", finalUrl.includes('#'));
      
      // Close the accordion when navigating
      console.log("[ACCORDION_ITEM] Closing accordion menu");
      dispatch({ type: 'CLOSE_MENU' });
      
      if (navigate) {
        console.log("[ACCORDION_ITEM] Using React Router navigate function");
        console.log("[ACCORDION_ITEM] Calling navigate with:", finalUrl);
        try {
          navigate(finalUrl);
          console.log("[ACCORDION_ITEM] Navigate function called successfully");
          console.log("[ACCORDION_ITEM] Window location AFTER navigate:", {
            href: window.location.href,
            pathname: window.location.pathname,
            hash: window.location.hash
          });
        } catch (error) {
          console.error("[ACCORDION_ITEM] ERROR during navigate:", error);
          console.error("[ACCORDION_ITEM] Error stack:", error.stack);
        }
      } else {
        console.log("[ACCORDION_ITEM] Navigate function not available, using window.location.href");
        console.log("[ACCORDION_ITEM] Setting window.location.href to:", finalUrl);
        try {
          window.location.href = finalUrl;
          console.log("[ACCORDION_ITEM] window.location.href set successfully");
        } catch (error) {
          console.error("[ACCORDION_ITEM] ERROR setting window.location.href:", error);
          console.error("[ACCORDION_ITEM] Error stack:", error.stack);
        }
      }
    } else {
      console.warn("[ACCORDION_ITEM] No valid URL for item:", item);
    }
    console.log("[ACCORDION_ITEM] ========== ITEM CLICK END ==========");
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
                          {settingsManager?.isOptionVisible ? (
                            settingsManager.isOptionVisible(link.id) ? (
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
                            ) : null
                          ) : (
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
                          )}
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
                                {settingsManager?.isOptionVisible ? (
                                  settingsManager.isOptionVisible(link.id) ? (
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
                                  ) : null
                                ) : (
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
                                )}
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
export const AccordionComponent = () => {
  return (
    <AccordionProvider>
      <AccordionComponentInner />
    </AccordionProvider>
  );
};

export const PureSupabaseAccordionComponent = AccordionComponent;

export default AccordionComponent;
