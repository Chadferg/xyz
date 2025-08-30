/**
 * Safety Page Component
 */

import React, { useState, useEffect, useCallback } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js"; // Import getThemedImagePath
import { useModal } from "@components/modal/hooks/00170-useModal";
import SafetyImageAnalysisAgent from "./agents/02400-safety-image-analysis-agent.js";
// Import CSS
import "../../../common/css/pages/02400-safety/02400-pages-style.css"; // Added CSS import

// 01 State Workspace Imports
import VideoAnalysisAgent from "./agents/02400-video-analysis-agent.js";

// Prompt Service for dynamic prompt management
import PromptsService from "@common/js/services/promptsService.js";

const PAGE_ID = "2400-safety";

const SafetyPageComponent = () => {
  const [currentState, setCurrentState] = useState(null);

  // Effect to set page title
  useEffect(() => {
    document.title = "Safety Page";
  }, []);

  const [isButtonContainerVisible, setIsButtonContainerVisible] = useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [chatData, setChatData] = useState(null); // For data from modals to potentially pass to chatbot
  const [sessionId, setSessionId] = useState(null);
  const { openModal } = useModal();

  const [activeAgentFlowId, setActiveAgentFlowId] = useState(null);
  const [isLoadingAgentFlowId, setIsLoadingAgentFlowId] = useState(false); // Single loading state for any agent flow ID fetch
  const [agentFlowIdError, setAgentFlowIdError] = useState(null); // Single error state

  const fetchAgentFlowId = useCallback(async (agentStateName) => {
    setIsLoadingAgentFlowId(true);
    setAgentFlowIdError(null);
    setActiveAgentFlowId(null); // Clear previous flow ID while fetching
    console.log(`[SafetyPage DEBUG] Fetching flow ID for page '${PAGE_ID}', state '${agentStateName}'`);
    try {
      const apiBaseUrl = (typeof window !== 'undefined' && window.location)
          ? `${window.location.protocol}//${window.location.host}`
          : (process.env.REACT_APP_API_BASE_URL || '');
      const response = await fetch(`${apiBaseUrl}/api/chatbots/${PAGE_ID}/${agentStateName}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch Agent chatbot ID for state '${agentStateName}': ${response.statusText} (${response.status})`);
      }
      const data = await response.json();
      if (!data.flow_id) {
        throw new Error(`Agent flow_id not found in API response for state '${agentStateName}'.`);
      }
      console.log(`[SafetyPage DEBUG] Fetched flow ID '${data.flow_id}' for state '${agentStateName}'`);
      setActiveAgentFlowId(data.flow_id);
      return data.flow_id; // Return for immediate use if needed
    } catch (err) {
      console.error(`Error fetching Agent flow ID for state '${agentStateName}':`, err);
      setAgentFlowIdError(err.message);
      setActiveAgentFlowId(null);
      return null;
    } finally {
      setIsLoadingAgentFlowId(false);
    }
  }, []);

  useEffect(() => {
    const newSessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
    setSessionId(newSessionId);
  }, []);

  useEffect(() => {
    const init = async () => {
      await settingsManager.initialize();
      setIsSettingsInitialized(true);
    };
    init();
  }, []);

  useEffect(() => {
    setIsButtonContainerVisible(false);
    const timer = setTimeout(() => setIsButtonContainerVisible(true), 100);
    return () => clearTimeout(timer);
  }, [currentState]);

  const handleStateChange = useCallback(async (newState, specificAgentState = null) => {
    // If clicking the same state button (and not a specific agent override), toggle off
    if (currentState === newState && !specificAgentState) {
      setCurrentState(null);
      setActiveAgentFlowId(null); // Clear flow ID when toggling off
      return;
    }

    setCurrentState(newState);

    if (newState === "agents") {
      const agentStateToFetch = specificAgentState || "agent"; // Default to generic 'agent' state
      await fetchAgentFlowId(agentStateToFetch);
    } else {
      setActiveAgentFlowId(null); // Clear flow ID if not in 'agents' state
    }
  }, [currentState, fetchAgentFlowId]);

  // Callback for when Risk Assessment modal submission is successful
  const handleRiskAssessmentSuccess = (result) => {
    console.log("[SafetyPage LOGGING] RiskAssessmentModal onSubmissionSuccess triggered.");
    setChatData(result); // Store any relevant data from the modal result
    // Now, activate the 'agents' state with the specific 'agent_risk_assessment' sub-state
    handleStateChange("agents", "agent_risk_assessment");
  };

  // Callback for when Minutes Compilation modal submission is successful
  const handleMinutesCompileSuccess = (result) => {
    console.log("[SafetyPage LOGGING] MinutesCompileModal onSubmissionSuccess triggered.");
    setChatData(result);
    handleStateChange("agents", "agent_minutes_compilation");
  };
  
  const handleLogout = () => {
    if (window.handleLogout) window.handleLogout();
    else console.error("Global handleLogout function not found.");
  };

  // Get the themed background image path
  const backgroundImagePath = getThemedImagePath('02400.png');

  return (
    <div
      className="safety-page page-background"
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
      <div className="content-wrapper">
        <div className="main-content">
          <div className="A-2400-navigation-container">
            <div className="A-2400-nav-row">
              <button type="button" className={`state-button ${currentState === "agents" ? "active" : ""}`} onClick={() => handleStateChange("agents")}>Agents</button>
              <button type="button" className={`state-button ${currentState === "upsert" ? "active" : ""}`} onClick={() => handleStateChange("upsert")}>Upsert</button>
              <button type="button" className={`state-button ${currentState === "workspace" ? "active" : ""}`} onClick={() => handleStateChange("workspace")}>Workspace</button>
              <button type="button" className={`state-button ${currentState === "video" ? "active" : ""}`} onClick={() => handleStateChange("video")}>Video Analysis</button>
            </div>
            {/* Page Title */}
            <button className="nav-button primary">Safety</button>
          </div>

          <div className={`A-2400-button-container ${isButtonContainerVisible ? "visible" : ""}`}>
            {currentState === "upsert" && (
              <>
                <button type="button" className="A-2400-modal-trigger-button" onClick={() => openModal("SafetyUpsertUrlModal", { triggerPage: PAGE_ID })}>Upsert URL</button>
                <button type="button" className="A-2400-modal-trigger-button" onClick={() => openModal("SafetyUpsertPdfModal", { triggerPage: PAGE_ID })}>Upsert PDF</button>
              </>
            )}
            {currentState === "agents" && (
              <>
                <button
                  type="button"
                  className="A-2400-modal-trigger-button"
                  onClick={() => openModal("SafetyMinutesCompileModal", {
                    triggerPage: PAGE_ID,
                    onSubmissionSuccess: handleMinutesCompileSuccess // Pass the new handler
                  })}
                >
                  Compile Minutes
                </button>
                <button
                  type="button"
                  className="A-2400-modal-trigger-button"
                  onClick={() =>
                    openModal("SafetyRiskAssessmentModal", {
                      triggerPage: PAGE_ID,
                      sessionId: sessionId,
                      // Pass the chatbot_id that the modal itself uses for its operations
                      config: {
                        chatbot_id: "d5840a64-d246-44ec-baf4-cab462048a67", // This is for the modal's internal use
                      },
                      onSubmissionSuccess: handleRiskAssessmentSuccess // This handler will trigger the page-level agent
                    })
                  }
                >
                  Risk Assessment
                </button>
                <button
                  type="button"
                  className="A-2400-modal-trigger-button"
                  onClick={() =>
                    openModal("SafetyImageAnalysisModal", {
                      triggerPage: PAGE_ID,
                      sessionId: sessionId,
                      onSubmissionSuccess: (result) => {
                        console.log("[SafetyPage LOGGING] SafetyImageAnalysisModal onSubmissionSuccess triggered.");
                        setChatData(result);
                        // Trigger the agents state to show results in chatbot
                        handleStateChange("agents", "agent_safety_analysis");
                      }
                    })
                  }
                >
                  Safety Image Analysis
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <button type="button" className="A-2400-modal-trigger-button" onClick={() => openModal("developmentModal", { triggerPage: PAGE_ID })}>Development Info</button>
            )}
            {currentState === "video" && (
              <button
                type="button"
                className="A-2400-modal-trigger-button"
                onClick={() =>
                  openModal("VideoAnalysisModal", {
                    triggerPage: PAGE_ID,
                    sessionId: sessionId,
                    onSubmissionSuccess: (result) => {
                      console.log("[SafetyPage LOGGING] VideoAnalysisModal onSubmissionSuccess triggered.");
                      setChatData(result);
                      // Trigger the agents state to show results in chatbot
                      handleStateChange("agents", "agent_video_analysis");
                    }
                  })
                }
              >
                Analyze Video
              </button>
            )}
          </div>
        </div>
      </div>
      {isSettingsInitialized ? (
        <AccordionProvider><AccordionComponent settingsManager={settingsManager} /></AccordionProvider>
      ) : (<p>Loading Accordion...</p>)}
      <button id="logout-button" onClick={handleLogout} className="A-2400-logout-button">
        <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      </button>
      <div className="chatbot-container">
        {currentState === "workspace" && (<SafetyWorkspaceChatbot pageId={PAGE_ID} state="workspace" />)}
        {currentState === "upsert" && (<SafetyUpsertChatbot pageId={PAGE_ID} state="upsert" />)}

        {currentState === "agents" && isLoadingAgentFlowId && (<p>Loading Agent Chatbot...</p>)}
        {currentState === "agents" && agentFlowIdError && (<p>Error loading Agent Chatbot: {agentFlowIdError}</p>)}
        {currentState === "agents" && activeAgentFlowId && !isLoadingAgentFlowId && !agentFlowIdError && (
          <SafetyAgentChatbot
            key={activeAgentFlowId} // Key changes when flowId changes
            flowId={activeAgentFlowId}
            chatData={chatData} // Pass any relevant data from modal
            sessionId={sessionId}
          />
        )}
        {console.log(`[SafetyPage LOGGING] Render check: currentState=${currentState}, activeAgentFlowId=${activeAgentFlowId}, isLoading=${isLoadingAgentFlowId}, error=${agentFlowIdError}`)}
      </div>
    </div>
  );
};

// Export the component as default
export default SafetyPageComponent;
