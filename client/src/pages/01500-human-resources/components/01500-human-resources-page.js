/**
 * Human Resources Page Component - Based on 00435 architecture pattern
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { useModal } from "@components/modal/hooks/00170-useModal.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";

// Import page-specific CSS
import "../css/01500-hr-page-style.css";

const HumanResourcesPageComponent = () => {
  const [currentState, setCurrentState] = useState(null); // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const { openModal } = useModal();

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[HumanResourcesPage] useEffect init started.");

      try {
        console.log("[HumanResourcesPage] BEFORE settingsManager.initialize()");
        await settingsManager.initialize();
        console.log("[HumanResourcesPage] AFTER settingsManager.initialize()");
        console.log("[HumanResourcesPage] BEFORE setIsSettingsInitialized(true)");
        setIsSettingsInitialized(true);
        console.log("[HumanResourcesPage] AFTER setIsSettingsInitialized(true)");
      } catch (error) {
        console.error(
          "[HumanResourcesPage] Error during settings initialization:",
          error
        );
        console.error("[HumanResourcesPage] Error Name:", error?.name);
        console.error("[HumanResourcesPage] Error Message:", error?.message);
        console.error("[HumanResourcesPage] Error Stack:", error?.stack);
        setIsSettingsInitialized(true);
      }
    };

    console.log("[HumanResourcesPage] Calling init() function...");
    init();
    console.log("[HumanResourcesPage] Called init() function.");

    return () => {
      // Cleanup function
    };
  }, []);

  // Effect to handle direct accordion link access
  useEffect(() => {
    const handleAccordionLinkAccess = () => {
      const urlParams = new URLSearchParams(window.location.search);
      const hash = window.location.hash.substring(1);
      const referrer = document.referrer;
      
      // Check if we came from an accordion link
      const isFromAccordion = referrer.includes('accordion') || 
                              urlParams.has('from') || 
                              hash.includes('cv-processing') || 
                              hash.includes('final-onboarding');
      
      console.log('[HumanResourcesPage] URL params:', urlParams.toString());
      console.log('[HumanResourcesPage] Hash:', hash);
      console.log('[HumanResourcesPage] Is from accordion:', isFromAccordion);
      
      // Auto-open CV Processing modal if accessed via CV Processing link
      if (hash === 'cv-processing' || urlParams.get('modal') === 'cv-processing') {
        setTimeout(() => {
          console.log('[HumanResourcesPage] Auto-opening CV Processing modal');
          handleOpenModal('CVProcessingModal', { 
            modalTitle: "CV Processing & Recruitment",
            triggerPage: "01500-human-resources",
            autoOpened: true
          });
        }, 500);
      }
      
      // Auto-open Final Onboarding modal if accessed via Final Onboarding link
      if (hash === 'final-onboarding' || urlParams.get('modal') === 'final-onboarding') {
        setTimeout(() => {
          console.log('[HumanResourcesPage] Auto-opening Final Onboarding modal');
          handleOpenModal('FinalOnboardingModal', { 
            modalTitle: "Final Onboarding Form",
            triggerPage: "01500-human-resources",
            autoOpened: true
          });
        }, 500);
      }
    };
    
    if (isSettingsInitialized) {
      handleAccordionLinkAccess();
    }
  }, [isSettingsInitialized, openModal]);

  // Effect for button visibility animation
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsButtonContainerVisible(true);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  // Log state changes for debugging
  useEffect(() => {
    console.log('[HumanResourcesPage] Current state changed to:', currentState);
  }, [currentState]);

  const handleStateChange = (newState) => {
    console.log('[HumanResourcesPage] State button clicked:', newState);
    console.log('[HumanResourcesPage] Button event received - checking CSS pointer events');
    console.log('[HumanResourcesPage] Current state before change:', currentState);
    
    // Add debugging for CSS pointer events
    const navContainer = document.querySelector('.A-01500-navigation-container');
    const navRow = document.querySelector('.A-01500-nav-row');
    if (navContainer) {
      const computedStyle = window.getComputedStyle(navContainer);
      console.log('[HumanResourcesPage] Navigation container pointer-events:', computedStyle.pointerEvents);
    }
    if (navRow) {
      const computedStyle = window.getComputedStyle(navRow);
      console.log('[HumanResourcesPage] Navigation row pointer-events:', computedStyle.pointerEvents);
    }
    
    setCurrentState(newState);
    console.log('[HumanResourcesPage] State change completed to:', newState);
  };

  const handleOpenModal = (modalId, modalProps = {}) => {
    console.log(`[HumanResourcesPage] Attempting to open modal: ${modalId}`);
    console.log(`[HumanResourcesPage] Modal Props:`, modalProps);
    openModal(modalId, modalProps);
  };

  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };

  // Get the themed background image path for HR
  const backgroundImagePath = getThemedImagePath("01500.png");

  return (
    <div
      className="human-resources-page page-background"
      style={{
        backgroundImage: `url(${backgroundImagePath})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center bottom',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed',
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center'
      }}
    >
      {/* Main Layout Structure */}
      <div className="content-wrapper" style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        justifyContent: 'center', 
        alignItems: 'center',
        width: '100%',
        flex: 1
      }}>
        <div className="main-content">
          {/* Navigation Container - Ensure always inspectable */}
          <div className="A-01500-navigation-container">
            <div className="A-01500-nav-row">
              {/* State Buttons */}
              <button
                type="button"
                className={`state-button ${currentState === "agents" ? "active" : ""}`}
                onClick={() => handleStateChange("agents")}
              >
                Agents
              </button>
              <button
                type="button"
                className={`state-button ${currentState === "upserts" ? "active" : ""}`}
                onClick={() => handleStateChange("upserts")}
              >
                Upserts
              </button>
              <button
                type="button"
                className={`state-button ${currentState === "workspace" ? "active" : ""}`}
                onClick={() => handleStateChange("workspace")}
              >
                Workspace
              </button>
            </div>
            <button className="nav-button primary">Human Resources</button>
          </div>

          {/* Modal Button Container - Using dynamic grid system */}
          <div className="content-wrapper-centered">
            <div
              className={`A-01500-button-container ${isButtonContainerVisible ? "visible" : ""}`}
            >
              {/* Action Buttons based on state */}
              {currentState === "agents" && (
                <>
                  {/* --- CV Processing Button --- */}
                  <button
                    type="button"
                    className="modal-trigger-button"
                    onClick={() => handleOpenModal('CVProcessingModal', { 
                      modalTitle: "CV Processing",
                      triggerPage: "01500-human-resources"
                    })}
                  >
                    📄 CV Processing
                  </button>
                  {/* --- AI Candidate Analysis Button --- */}
                  <button
                    type="button"
                    className="modal-trigger-button"
                    onClick={() => handleOpenModal('AICandidateAnalysisModal', { 
                      modalTitle: "AI Candidate Analysis",
                      triggerPage: "01500-human-resources"
                    })}
                  >
                    🤖 AI Analysis
                  </button>
                </>
              )}
              {currentState === "upserts" && (
                <>
                  {/* --- Upload Files Button --- */}
                  <button
                    type="button"
                    className="modal-trigger-button"
                    onClick={() => handleOpenModal('UpsertFileModal', {
                      modalTitle: "Upload Files",
                      triggerPage: "01500-human-resources"
                    })}
                  >
                    📄 Upload Files
                  </button>
                  {/* --- Import from URL Button --- */}
                  <button
                    type="button"
                    className="modal-trigger-button"
                    onClick={() => handleOpenModal('UpsertUrlModal', { 
                      modalTitle: "Import from URL",
                      triggerPage: "01500-human-resources"
                    })}
                  >
                    🌐 Import from URL
                  </button>
                  {/* --- Cloud Import Button --- */}
                  <button
                    type="button"
                    className="modal-trigger-button"
                    onClick={() => handleOpenModal('UpsertCloudModal', { 
                      modalTitle: "Cloud Import",
                      triggerPage: "01500-human-resources"
                    })}
                  >
                    ☁️ Cloud Import
                  </button>
                  {/* --- Advanced/Bulk Button --- */}
                  <button
                    type="button"
                    className="modal-trigger-button"
                    onClick={() => handleOpenModal('UpsertUnstructuredModal', { 
                      modalTitle: "Advanced/Bulk Processing",
                      triggerPage: "01500-human-resources"
                    })}
                  >
                    ⚙️ Advanced/Bulk
                  </button>
                </>
              )}
              {currentState === "workspace" && (
                 <>
                   {/* --- Employee Dashboard Setup Button --- */}
                  <button
                    type="button"
                    className="modal-trigger-button"
                    onClick={() => handleOpenModal('EmployeeDashboardSetupModal', { 
                      modalTitle: "Employee Dashboard Setup",
                      triggerPage: "01500-human-resources"
                    })}
                  >
                    📊 Dashboard Setup
                  </button>
                  {/* --- Working Employee Details Button --- */}
                  <button
                    type="button"
                    className="modal-trigger-button"
                    onClick={() => handleOpenModal('WorkingEmployeeDetailsModal', { 
                      modalTitle: "Working Employee Details",
                      triggerPage: "01500-human-resources"
                    })}
                  >
                    👥 Working Employee
                  </button>
                  {/* --- Performance Comparison Button --- */}
                  <button
                    type="button"
                    className="modal-trigger-button"
                    onClick={() => handleOpenModal('PerformanceComparisonModal', { 
                      modalTitle: "Performance Comparison Analysis",
                      triggerPage: "01500-human-resources"
                    })}
                  >
                    📈 Performance Comparison
                  </button>
                  {/* --- Final Onboarding Form Button --- */}
                  <button
                    type="button"
                    className="modal-trigger-button"
                    onClick={() => handleOpenModal('FinalOnboardingModal', { 
                      modalTitle: "Final Onboarding Form",
                      triggerPage: "01500-human-resources"
                    })}
                  >
                    📝 Final Onboarding
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Accordion Component */}
      {isSettingsInitialized ? (
        <>
          <AccordionProvider>
            <AccordionComponent settingsManager={settingsManager} />
          </AccordionProvider>
        </>
      ) : (
        <p>Loading Accordion...</p>
      )}
      
      {/* Logout Button */}
      <button
        id="logout-button"
        onClick={handleLogout}
        className="logout-button"
      >
        <svg
          className="logout-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      </button>
    </div>
  );
};

export default HumanResourcesPageComponent;
