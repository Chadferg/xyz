/**
 * Quantity Surveying Page Component - Based on 0102-administration structure
 */

import React, { useState, useEffect, useCallback } from "react"; // Added useCallback
// Assume a background component exists or will be created for 2025
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
import { useModal } from '@components/modal/hooks/00170-useModal'; // Import useModal
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js"; // Import Supabase client
// Removed direct import of DrawingComparisonModal as it's handled by ModalProvider/registry

// Import CSS
import "../../../common/css/pages/02025-quantity-surveying/02025-pages-style.css"; // Added CSS import

// Import chatbot components for Quantity Surveying page

// Renamed component
const QuantitySurveyingPageComponent = () => {
  const { openModal } = useModal(); // Get openModal function
  const [currentState, setCurrentState] = useState(null); // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] = useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [modalConfigs, setModalConfigs] = useState({}); // State for modal configurations
  const [supabaseClient, setSupabaseClient] = useState(null); // State for Supabase client

  // Effect for Supabase client initialization
  useEffect(() => {
    let isMounted = true;
    const initializeClient = async () => {
      try {
        console.log("[QuantitySurveyingPage] Attempting to get Supabase client...");
        const client = await supabaseClientModule.getSupabase();
        if (client && typeof client.from === 'function' && isMounted) {
          console.log("[QuantitySurveyingPage] Setting Supabase client state.");
          setSupabaseClient(client);
        } else if (isMounted) {
          console.error("[QuantitySurveyingPage] Failed to get valid Supabase client instance or component unmounted.");
        }
      } catch (error) {
        console.error("[QuantitySurveyingPage] Error initializing Supabase client:", error);
      }
    };
    initializeClient();
    return () => { isMounted = false; };
  }, []);
  // Effect for settings initialization and fetching modal configs
  useEffect(() => {
    const init = async () => {
      console.log("[QuantitySurveyingPage] useEffect init started.");
      try {
        // Initialize UI settings
        console.log("[QuantitySurveyingPage] Initializing settingsManager...");
        await settingsManager.initialize();
        console.log("[QuantitySurveyingPage] Applying settings...");
        // await settingsManager.applySettings(); // DO NOT CALL as per documentation
        // console.log("[QuantitySurveyingPage] Settings applied successfully."); // DO NOT CALL
        // Set isSettingsInitialized to true here, as settings are crucial for the page structure.
        setIsSettingsInitialized(true);
        console.log("[QuantitySurveyingPage] isSettingsInitialized set to true.");
        // Fetch modal configurations if Supabase client is ready
        if (supabaseClient && typeof supabaseClient.from === 'function') {
          console.log("[QuantitySurveyingPage] Supabase client ready. Attempting to fetch modal configurations...");
          const { data, error } = await supabaseClient
            .from('modal_configurations')
            .select('*')
            .eq('target_page_prefix', '2025'); // Fetch configs for this page

          if (error) {
            console.error("[QuantitySurveyingPage] Error fetching modal configurations:", error);
            // Log the error but do not prevent the rest of the component from working
            // if settings initialization was successful.
          }

          if (data) {
            // Convert array to object keyed by modal_key for easier lookup
            const configs = data.reduce((acc, config) => {
              acc[config.modal_key] = config;
              return acc;
            }, {});
            console.log("[QuantitySurveyingPage] Modal configurations fetched successfully.");
            setModalConfigs(configs);
          } else {
             console.log("[QuantitySurveyingPage] No modal configurations found for prefix 2025.");
             setModalConfigs({});
          }
        } else {
           console.log("[QuantitySurveyingPage] Supabase client not ready or invalid for fetching modal configs. Modal configs will not be loaded.");
        }

      } catch (error) {
        console.error("[QuantitySurveyingPage] An error occurred during initialization:", error);
        // If an error occurs during settings initialization, isSettingsInitialized will remain false,
        // and the loading message will be displayed.
      }
    };

    // Run init only when supabaseClient is available
    // This ensures modal configs are fetched once Supabase is ready.
    // Settings initialization happens regardless.
    console.log("[QuantitySurveyingPage] Checking if Supabase client is available to run init...");
    if (supabaseClient) {
        console.log("[QuantitySurveyingPage] Supabase client available. Calling init() function...");
        init();
        console.log("[QuantitySurveyingPage] Called init() function.");
    } else {
        console.log("[QuantitySurveyingPage] Supabase client not yet available. init() will run once it is.");
        // We still need to initialize settings even if Supabase is not ready.
        // Let's move settings initialization outside the supabaseClient check.
        const initSettingsOnly = async () => {
             console.log("[QuantitySurveyingPage] Initializing settingsManager (Supabase not ready)...");
             try {
                 await settingsManager.initialize();
                 // await settingsManager.applySettings(); // DO NOT CALL as per documentation
                 console.log("[QuantitySurveyingPage] Settings applied successfully (Supabase not ready). Setting isSettingsInitialized to true.");
                 setIsSettingsInitialized(true);
             } catch (error) {
                 console.error("[QuantitySurveyingPage] Error during settings initialization (Supabase not ready):", error);
             }
        };
        initSettingsOnly();
    }

    // Auth listener setup (Keep commented out for now)
    /* ... */

    // Cleanup function
    return () => {
      /* ... */
    };
  }, [supabaseClient]); // Re-run when supabaseClient is set

  // Effect for button visibility animation
  useEffect(() => {
    setIsButtonContainerVisible(false);
    const timer = setTimeout(() => {
      setIsButtonContainerVisible(true);
    }, 100);
    return () => clearTimeout(timer);
  }, [currentState]);

  const handleStateChange = (newState) => {
    // Toggle logic: if clicking the same button, deactivate; otherwise, activate new state.
    setCurrentState(prevState => prevState === newState ? null : newState);
  };

  // Callback function for modals to call on successful flow initiation
  const onFlowSuccess = useCallback((targetState) => {
    console.log(`[QuantitySurveyingPage] Flow success reported. Switching state to: ${targetState}`);
    if (targetState) {
      setCurrentState(targetState);
    } else {
      console.warn("[QuantitySurveyingPage] Flow success reported, but no targetState provided.");
      // Optionally, default to a specific state or do nothing
    }
  }, []); // Empty dependency array means this function is stable

  // Updated modal click handler
  const handleModalClick = (modalKey) => {
    console.log("[QuantitySurveyingPage] Modal click triggered for key:", modalKey);
    const config = modalConfigs[modalKey];

    if (config) {
      console.log("[QuantitySurveyingPage] Found config for modal:", config);
      // Pass the fetched configuration and the success callback to the modal
        openModal(modalKey, {
          triggerPage: "2025-QuantitySurveying",
          modalConfig: config, // Pass the specific config object
          onFlowSuccess: onFlowSuccess, // Pass the callback function
          supabaseClient: supabaseClient // Pass the supabaseClient
        });
      } else {
        console.warn(`[QuantitySurveyingPage] No configuration found for modal key: ${modalKey}. Opening without config.`);
        // Fallback or error handling: Open modal without config or show an error
        // For now, just open with triggerPage and supabaseClient
         openModal(modalKey, { triggerPage: "2025-QuantitySurveying", supabaseClient: supabaseClient });
         // TODO: Decide if modals should open if config is missing
      }
    };

  // Logout handler
  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };

  // Get the themed background image path
  const backgroundImagePath = getThemedImagePath('02025.png');

  return (
    <div
      className="quantity-surveying-page page-background" // Updated class
      style={{
        backgroundImage: `url(${backgroundImagePath})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center bottom',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed',
        minHeight: '100vh',
        width: '100%'
      }}
    >
      {/* Main Layout Structure */}
      <div className="content-wrapper">
        <div className="main-content">
          {/* Navigation Container */}
          <div className="A-2025-navigation-container"> {/* Updated class */}
            <div className="A-2025-nav-row"> {/* Updated class */}
              {/* Define appropriate states for Quantity Surveying */}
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
                Upsert
              </button>
              <button
                type="button"
                className={`state-button ${currentState === "workspace" ? "active" : ""}`}
                onClick={() => handleStateChange("workspace")}
              >
                Workspace
              </button>
            </div>
            {/* Page Title */}
            <button className="nav-button primary">Quantity Surveying</button>
          </div>

          {/* Button container */}
          <div
            className={`A-2025-button-container ${isButtonContainerVisible ? "visible" : ""}`} // Updated class
          >
            {/* Updated Action Buttons (Placeholders) */}
            {currentState === "agents" && (
              <>
                {/* Placeholder buttons for Agents state */}
                <button
                  type="button"
                  className="A-2025-modal-trigger-button" // Updated class
                  onClick={() => handleModalClick("agentAction1")}
                >
                  Agent Action 1 {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="A-2025-modal-trigger-button" // Updated class
                  onClick={() => handleModalClick("agentAction2")}
                >
                  Agent Action 2 {/* Updated title */}
                </button>
              </>
            )}
            {currentState === "upserts" &&
              <>
                {/* Buttons for Upsert state */}
                <button
                  type="button"
                  className="A-2025-modal-trigger-button"
                  onClick={() => handleModalClick("qsUpsertDocxModal")}
                >
                  Upsert DOCX
                </button>
                <button
                  type="button"
                  className="A-2025-modal-trigger-button"
                  onClick={() => handleModalClick("qsUpsertPdfImageModal")}
                >
                  Upsert PDF/Image
                </button>
                <button
                  type="button"
                  className="A-2025-modal-trigger-button"
                  onClick={() => handleModalClick("qsUpsertPdfModal")}
                >
                  Upsert PDF
                </button>
                 <button
                  type="button"
                  className="A-2025-modal-trigger-button"
                  onClick={() => handleModalClick("qsUpsertTextModal")}
                >
                  Upsert Text
                </button>
              </>
            }
            {currentState === "workspace" &&
              <>
                {/* Button for Drawing Comparison Modal */}
                <button
                  type="button"
                  className="A-2025-modal-trigger-button" // Updated class
                  onClick={() => handleModalClick("drawingComparisonModal")} // Updated modal ID
                >
                  Drawing comparison {/* Updated text */}
                </button>
                {/* Button for Invoice Handling Modal */}
                <button
                  type="button"
                  className="A-2025-modal-trigger-button" // Use the same class
                  onClick={() => handleModalClick("invoiceHandlingModal")} // New modal ID
                >
                  Invoice handling {/* New text */}
                </button>
              </>
            }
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
        className="A-2400-logout-button" // Use 2400 class for styling (as per previous task)
      >
        <svg
          className="icon"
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
      {/* Conditionally Render Chatbots based on state */}
      <div className="chatbot-container">
        {currentState === "workspace" && <WorkspaceChatbot />}
        {currentState === "upserts" && <UpsertChatbot />}
        {currentState === "agents" && <AgentChatbot />}
      </div>
      {/* Modal container removed - handled by ModalProvider or similar */}
    </div>
  );
};

// Export the component as default
export default QuantitySurveyingPageComponent;
