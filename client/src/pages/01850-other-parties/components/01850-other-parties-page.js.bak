/**
 * Other Parties Page Component - Based on 0102-administration structure
 */

import React, { useState, useEffect, useCallback } from "react"; // Added useCallback
// Assume a background component exists or will be created for 1850
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js"; // Import getThemedImagePath
import { useModal } from '@components/modal/hooks/00170-useModal'; // Import useModal
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js"; // Import Supabase client
// Removed direct import of DrawingComparisonModal as it's handled by ModalProvider/registry

// Import CSS
import "../../../common/css/pages/01850-other-parties/01850-pages-style.css"; // Added CSS import

// Import chatbot components for Other Parties page

// Renamed component
const OtherPartiesPageComponent = () => {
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
        console.log("[OtherPartiesPage] Attempting to get Supabase client...");
        const client = await supabaseClientModule.getSupabase();
        if (client && typeof client.from === 'function' && isMounted) {
          console.log("[OtherPartiesPage] Setting Supabase client state.");
          setSupabaseClient(client);
        } else if (isMounted) {
          console.error("[OtherPartiesPage] Failed to get valid Supabase client instance or component unmounted.");
        }
      } catch (error) {
        console.error("[OtherPartiesPage] Error initializing Supabase client:", error);
      }
    };
    initializeClient();
    return () => { isMounted = false; };
  }, []);
  // Effect for settings initialization and fetching modal configs
  useEffect(() => {
    const init = async () => {
      console.log("[OtherPartiesPage] useEffect init started.");
      try {
        // Initialize UI settings
        console.log("[OtherPartiesPage] Initializing settingsManager...");
        await settingsManager.initialize();
        console.log("[OtherPartiesPage] Applying settings...");
        // await settingsManager.applySettings(); // DO NOT CALL as per documentation
        // console.log("[OtherPartiesPage] Settings applied successfully."); // DO NOT CALL
        // Set isSettingsInitialized to true here, as settings are crucial for the page structure.
        setIsSettingsInitialized(true);
        console.log("[OtherPartiesPage] isSettingsInitialized set to true.");
        // Fetch modal configurations if Supabase client is ready
        if (supabaseClient && typeof supabaseClient.from === 'function') {
          console.log("[OtherPartiesPage] Supabase client ready. Attempting to fetch modal configurations...");
          const { data, error } = await supabaseClient
            .from('modal_configurations')
            .select('*')
            .eq('target_page_prefix', '1850'); // Fetch configs for this page

          if (error) {
            console.error("[OtherPartiesPage] Error fetching modal configurations:", error);
            // Log the error but do not prevent the rest of the component from working
            // if settings initialization was successful.
          }

          if (data) {
            // Convert array to object keyed by modal_key for easier lookup
            const configs = data.reduce((acc, config) => {
              acc[config.modal_key] = config;
              return acc;
            }, {});
            console.log("[OtherPartiesPage] Modal configurations fetched successfully.");
            setModalConfigs(configs);
          } else {
             console.log("[OtherPartiesPage] No modal configurations found for prefix 1850.");
             setModalConfigs({});
          }
        } else {
           console.log("[OtherPartiesPage] Supabase client not ready or invalid for fetching modal configs. Modal configs will not be loaded.");
        }

      } catch (error) {
        console.error("[OtherPartiesPage] An error occurred during initialization:", error);
        // If an error occurs during settings initialization, isSettingsInitialized will remain false,
        // and the loading message will be displayed.
      }
    };

    // Run init only when supabaseClient is available
    // This ensures modal configs are fetched once Supabase is ready.
    // Settings initialization happens regardless.
    console.log("[OtherPartiesPage] Checking if Supabase client is available to run init...");
    if (supabaseClient) {
        console.log("[OtherPartiesPage] Supabase client available. Calling init() function...");
        init();
        console.log("[OtherPartiesPage] Called init() function.");
    } else {
        console.log("[OtherPartiesPage] Supabase client not yet available. init() will run once it is.");
        // We still need to initialize settings even if Supabase is not ready.
        // Let's move settings initialization outside the supabaseClient check.
        const initSettingsOnly = async () => {
             console.log("[OtherPartiesPage] Initializing settingsManager (Supabase not ready)...");
             try {
                 await settingsManager.initialize();
                 // await settingsManager.applySettings(); // DO NOT CALL as per documentation
                 console.log("[OtherPartiesPage] Settings applied successfully (Supabase not ready). Setting isSettingsInitialized to true.");
                 setIsSettingsInitialized(true);
             } catch (error) {
                 console.error("[OtherPartiesPage] Error during settings initialization (Supabase not ready):", error);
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
    console.log(`[OtherPartiesPage] Flow success reported. Switching state to: ${targetState}`);
    if (targetState) {
      setCurrentState(targetState);
    } else {
      console.warn("[OtherPartiesPage] Flow success reported, but no targetState provided.");
      // Optionally, default to a specific state or do nothing
    }
  }, []); // Empty dependency array means this function is stable

  // Updated modal click handler
  const handleModalClick = (modalKey) => {
    console.log("[OtherPartiesPage] Modal click triggered for key:", modalKey);
    const config = modalConfigs[modalKey];

    if (config) {
      console.log("[OtherPartiesPage] Found config for modal:", config);
      // Pass the fetched configuration and the success callback to the modal
        openModal(modalKey, {
          triggerPage: "1850-OtherParties",
          modalConfig: config, // Pass the specific config object
          onFlowSuccess: onFlowSuccess, // Pass the callback function
          supabaseClient: supabaseClient // Pass the supabaseClient
        });
      } else {
        console.warn(`[OtherPartiesPage] No configuration found for modal key: ${modalKey}. Opening without config.`);
        // Fallback or error handling: Open modal without config or show an error
        // For now, just open with triggerPage and supabaseClient
         openModal(modalKey, { triggerPage: "1850-OtherParties", supabaseClient: supabaseClient });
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
  const backgroundImagePath = getThemedImagePath('01850.png');

  return (
    <div
      className="other-parties-page page-background" // Updated class
      style={{
        backgroundImage: `url(${backgroundImagePath})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center bottom',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed',
        minHeight: '100vh',
        width: '100%',
        zIndex: -1, // Ensure it's behind content
      }}
    >
      {/* Main Layout Structure */}
      <div className="content-wrapper">
        <div className="main-content">
          {/* Navigation Container */}
          <div className="A-1850-navigation-container"> {/* Updated class */}
            <div className="A-1850-nav-row"> {/* Updated class */}
              {/* Define appropriate states for Other Parties */}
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
            <button className="nav-button primary">Other Parties</button>
          </div>

          {/* Button container */}
          <div
            className={`A-1850-button-container ${isButtonContainerVisible ? "visible" : ""}`} // Updated class
          >
            {/* Updated Action Buttons (Placeholders) */}
            {currentState === "agents" && (
              <>
                {/* Placeholder buttons for Agents state */}
                <button
                  type="button"
                  className="A-1850-modal-trigger-button" // Updated class
                  onClick={() => handleModalClick("agentAction1")}
                >
                  Agent Action 1 {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="A-1850-modal-trigger-button" // Updated class
                  onClick={() => handleModalClick("agentAction2")}
                >
                  Agent Action 2 {/* Updated title */}
                </button>
              </>
            )}
            {currentState === "upserts" &&
              <>
                {/* Placeholder buttons for Upserts state */}
                <button
                  type="button"
                  className="A-1850-modal-trigger-button" // Updated class
                  onClick={() => handleModalClick("upsertAction1")}
                >
                  Upsert Action 1 {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="A-1850-modal-trigger-button" // Updated class
                  onClick={() => handleModalClick("upsertAction2")}
                >
                  Upsert Action 2 {/* Updated title */}
                </button>
              </>
            }
            {currentState === "workspace" && (
              // Placeholder button for Workspace state
              <button
                type="button"
                className="A-1850-modal-trigger-button" // Updated class
                onClick={() => handleModalClick("workspaceAction1")}
              >
                Workspace Action 1 {/* Updated title */}
              </button>
            )}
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
        className="A-1850-logout-button" // Use page-specific class for styling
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
export default OtherPartiesPageComponent;
