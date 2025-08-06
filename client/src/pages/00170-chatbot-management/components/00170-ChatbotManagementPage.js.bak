import React, { useState, useEffect, useCallback } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { Button, Alert } from 'react-bootstrap';
import { environment } from "@common/js/config/00100-environment.js"; // Import environment

import "../css/00170-chatbot-management.css"; // New CSS file

// --- Page Prefix to Name Mapping ---
// Updated to use 5-digit prefixes as required
const pageNameMapping = {
  '00100': 'Home/Login', '00102': 'Administration', '00150': 'User Signup', '00155': 'User Management',
  '00165': 'Settings/Debug', '00170': 'Modal Management', '00175': 'Auth', '00200': 'Commercial',
  '00300': 'Construction', '00425': 'Contracts Pre-Award', '00435': 'Contracts Post-Award',
  '00825': 'Architectural', '00835': 'Chemical Engineering', '00850': 'Civil Engineering',
  '00860': 'Electrical Engineering', '00870': 'Mechanical Engineering', '00872': 'Developer',
  '00875': 'Sales', '00877': 'Sundry', '00880': 'Board of Directors', '00882': 'Director Construction',
  '00883': 'Director Contracts', '00884': 'Director Engineering', '00884-1': 'Director Finance',
  '00885': 'Director HSE', '00886': 'Director Logistics', '00888': 'Director Procurement', 
  '00890': 'Director Projects', '00895': 'Director Project', '00900': 'Document Control', 
  '01000': 'Environmental', '01100': 'Ethics', '01200': 'Finance', '01300': 'Governance', 
  '01400': 'Health', '01500': 'Human Resources', '01600': 'Local Content', '01700': 'Logistics', 
  '01750': 'Legal', '01800': 'Operations', '01850': 'Other Parties', '01900': 'Procurement',
  '02000': 'Human Resources', '02025': 'Quantity Surveying', '02035': 'Scheduling', 
  '02050': 'Information Technology', '02075': 'Inspection', '02100': 'Public Relations', 
  '02200': 'Quality Assurance', '02250': 'Quality Control', '02400': 'Safety', '02500': 'Security', 
  '02600': 'Quality Assurance', '02900': 'Quality Control', '03000': 'Landscaping',
  '04500': 'Ethics', '04600': 'Finance', '04700': 'Governance', '04800': 'Health'
};

// Helper function to convert page identifier to 5-digit prefix
const getPagePrefix = (pageId) => {
  if (!pageId) return 'N/A';
  // Extract the numeric part from page identifiers like "0102-administration" or "2050-information-technology"
  const match = pageId.match(/^(\d+)/);
  if (match) {
    const numericPart = match[1];
    // Pad to 5 digits
    return numericPart.padStart(5, '0');
  }
  return pageId;
};

const getPageName = (prefix) => pageNameMapping[prefix] || prefix || 'N/A';

const ChatbotManagementPage = () => {
  // State for raw chatbot data (array of all chatbot configurations)
  const [chatbotData, setChatbotData] = useState(null);
  const [chatbotLoading, setChatbotLoading] = useState(true);
  const [chatbotError, setChatbotError] = useState(null);
  const [isAddChatbotModalOpen, setIsAddChatbotModalOpen] = useState(false);
  const [isEditChatbotModalOpen, setIsEditChatbotModalOpen] = useState(false);
  const [editingChatbotData, setEditingChatbotData] = useState(null);
  const [newChatbotData, setNewChatbotData] = useState({ page: '', state: '', flow_id: '' });
  const [chatbotModalError, setChatbotModalError] = useState(null);
  const [isChatbotSubmitting, setIsChatbotSubmitting] = useState(false);

  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);

  // --- Chatbot Data Fetching ---
  const fetchData = useCallback(async () => {
    console.log("[ChatbotManagementPage] Fetching chatbot data...");
    setChatbotLoading(true);
    setChatbotError(null);

    try {
      // Fetch Chatbot Data (raw array)
      const apiBaseUrl = environment.apiUrl || '';
      const response = await fetch(`${apiBaseUrl}/api/chatbots`);

      if (!response.ok) {
        let errorText = `HTTP error! status: ${response.status}`;
        try {
          const textBody = await response.text();
          errorText = textBody || errorText;
          try {
            const errorData = JSON.parse(textBody);
            errorText = errorData.error || errorData.message || textBody;
          } catch (jsonParseError) {
            console.warn("[ChatbotManagementPage] Failed to parse chatbot error response as JSON, using text body:", jsonParseError);
            errorText = textBody || errorText;
          }
        } catch (readError) {
          console.error("[ChatbotManagementPage] Failed to read chatbot error response body:", readError);
          errorText = `HTTP error! status: ${response.status} - Unable to read response body`;
        }
        
        console.error("[ChatbotManagementPage] Chatbot API error:", errorText);
        setChatbotError(errorText);
        setChatbotData(null);
        return;
      }

      const data = await response.json();
      // Store raw data for full display instead of grouping
      setChatbotData(data);
      console.log("[ChatbotManagementPage] Chatbot data fetched and formatted:", data);

    } catch (fetchError) {
      console.error("[ChatbotManagementPage] Error fetching or processing chatbot data:", fetchError);
      setChatbotError(fetchError.message || 'An unknown error occurred fetching chatbot data');
      setChatbotData(null);
    } finally {
      setChatbotLoading(false);
    }

  }, []);

  // Initialize settings manager
  useEffect(() => {
    const initSettings = async () => {
      try {
        await settingsManager.initialize();
        await settingsManager.applySettings();
        setIsSettingsInitialized(true);
      } catch (err) {
        console.error("[ChatbotManagementPage] Error initializing settings:", err);
        setChatbotError(new Error("Failed to initialize UI settings."));
      }
    };
    initSettings();
  }, []);

  // Fetch initial data
  useEffect(() => {
    if (isSettingsInitialized) {
      fetchData();
    }
  }, [isSettingsInitialized, fetchData]);

  // --- Chatbot Management Handlers ---
  const resetChatbotModalState = () => {
    setChatbotModalError(null);
    setIsChatbotSubmitting(false);
  };

  const handleCloseAddChatbotModal = () => {
    setIsAddChatbotModalOpen(false);
    setNewChatbotData({ page: '', state: '', flow_id: '' });
    resetChatbotModalState();
  };

  const handleCloseEditChatbotModal = () => {
    setIsEditChatbotModalOpen(false);
    setEditingChatbotData(null);
    resetChatbotModalState();
  };

  const handleAddChatbotInputChange = (event) => {
    const { name, value } = event.target;
    setNewChatbotData(prev => ({ ...prev, [name]: value }));
  };

  const handleEditChatbotInputChange = (event) => {
    const { name, value } = event.target;
    if (name === 'flow_id' && editingChatbotData) {
        setEditingChatbotData(prev => ({ ...prev, flow_id: value }));
    }
  };

  const handleEditChatbotClick = useCallback((chatbot) => {
    setEditingChatbotData({ 
      page: chatbot.page, 
      state: chatbot.state, 
      flow_id: chatbot.flow_id 
    });
    setIsEditChatbotModalOpen(true);
    setChatbotModalError(null);
  }, []);

  const handleDeleteChatbotClick = useCallback(async (chatbot) => {
    if (!window.confirm(`Are you sure you want to delete the chatbot for page '${chatbot.page}' and state '${chatbot.state}'?`)) {
        return;
    }

    setChatbotLoading(true);
    setChatbotError(null);
    try {
      const apiBaseUrl = environment.apiUrl || '';
      const response = await fetch(`${apiBaseUrl}/api/chatbots/${chatbot.page}/${chatbot.state}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        let errorText = `HTTP error! status: ${response.status}`;
        try {
          const textBody = await response.text();
          errorText = textBody || errorText;
          try {
            const errorData = JSON.parse(textBody);
            errorText = errorData.error || errorData.message || textBody;
          } catch (jsonParseError) {
             console.warn("[handleDeleteChatbotClick] Failed to parse error response as JSON, using text body:", jsonParseError);
             errorText = textBody || errorText;
          }
        } catch (readError) {
           console.error("[handleDeleteChatbotClick] Failed to read error response body:", readError);
           errorText = `HTTP error! status: ${response.status} - Unable to read response body`;
        }
        throw new Error(errorText);
      }

      console.log(`Chatbot for page ${chatbot.page}, state ${chatbot.state} deleted successfully via API.`);
      // Refresh data
      fetchData();
    } catch (error) {
      console.error("Error during chatbot deletion:", error);
      setChatbotError(error.message || 'An error occurred while deleting chatbot');
    } finally {
      setChatbotLoading(false);
    }
  }, [fetchData]);

  const handleAddNewChatbotSubmit = async (event) => {
    event.preventDefault();
    setIsChatbotSubmitting(true);
    setChatbotModalError(null);

    try {
      const apiBaseUrl = environment.apiUrl || '';
      const response = await fetch(`${apiBaseUrl}/api/chatbots`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newChatbotData),
      });

      if (!response.ok) {
        let errorText = `HTTP error! status: ${response.status}`;
        try {
          const errorData = await response.json();
          errorText = errorData.error || errorData.message || errorText;
        } catch (e) { /* Ignore if response is not JSON */ }
        throw new Error(errorText);
      }

      console.log("New chatbot added successfully");
      handleCloseAddChatbotModal();
      fetchData();

    } catch (error) {
      console.error("Error adding new chatbot:", error);
      setChatbotModalError(error.message || 'An unexpected error occurred while adding chatbot.');
    } finally {
      setIsChatbotSubmitting(false);
    }
  };

  const handleUpdateChatbotSubmit = async (event) => {
    event.preventDefault();
    if (!editingChatbotData) return;

    setIsChatbotSubmitting(true);
    setChatbotModalError(null);

    const { page, state, flow_id } = editingChatbotData;

    try {
      const apiBaseUrl = environment.apiUrl || '';
      const response = await fetch(`${apiBaseUrl}/api/chatbots/${page}/${state}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ flow_id }),
      });

      if (!response.ok) {
        let errorText = `HTTP error! status: ${response.status}`;
        try {
          const errorData = await response.json();
          errorText = errorData.error || errorData.message || errorText;
        } catch (e) { /* Ignore if response is not JSON */ }
        throw new Error(errorText);
      }

      console.log("Chatbot updated successfully");
      handleCloseEditChatbotModal();
      fetchData();

    } catch (error) {
      console.error("Error updating chatbot:", error);
      setChatbotModalError(error.message || 'An unexpected error occurred while updating chatbot.');
    } finally {
      setIsChatbotSubmitting(false);
    }
  };

  if (!isSettingsInitialized || chatbotLoading) return <div>Loading Chatbot Management Page...</div>;
  if (chatbotError && !chatbotData) return <div>Error loading chatbot data: {chatbotError}</div>;

  // Calculate total chatbot count
  const totalChatbots = chatbotData ? chatbotData.length : 0;

  return (
    <div className="chatbot-management-page">
      <div className="content-wrapper">
        <div className="main-content">
          <h1>Chatbot Management Console</h1>
          <p>Manage chatbot configurations.</p>

          {/* --- Chatbot Management Section --- */}
          <div className="chatbot-management-section">
            <div className="page-header">
              <h2>Chatbot Configurations ({totalChatbots})</h2>
              <div className="page-header-actions">
                <button
                  onClick={fetchData}
                  disabled={chatbotLoading}
                  className="btn btn-primary"
                >
                  {chatbotLoading ? 'Refreshing...' : 'Refresh All Data'}
                </button>
                <button
                  onClick={() => setIsAddChatbotModalOpen(true)}
                  disabled={chatbotLoading}
                  className="btn btn-success"
                >
                  Add New Chatbot
                </button>
              </div>
            </div>

            {chatbotLoading ? (
              <p>Loading chatbot data...</p>
            ) : chatbotError ? (
              <p className="error-message">Error loading chatbot data: {chatbotError}</p>
            ) : !chatbotData || chatbotData.length === 0 ? (
              <p>No chatbot configurations found.</p>
            ) : (
              <table className="chatbotTable">
                <thead>
                  <tr>
                    <th>Page Prefix</th>
                    <th>Page Name</th>
                    <th>State</th>
                    <th>Chatbot ID (Flow ID)</th>
                    <th>Sector</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {[...chatbotData].sort((a, b) => a.page.localeCompare(b.page)).map((chatbot, index) => {
                    const pagePrefix = getPagePrefix(chatbot.page);
                    const pageName = getPageName(pagePrefix);
                    return (
                      <tr key={`${chatbot.page}-${chatbot.state}-${index}`}>
                        <td>{pagePrefix}</td>
                        <td>{pageName}</td>
                        <td>{chatbot.state}</td>
                        <td>{chatbot.flow_id}</td>
                        <td>{chatbot.sector || "N/A"}</td>
                        <td>
                          <Button size="sm" variant="secondary" onClick={() => handleEditChatbotClick(chatbot)} className="me-1">Edit</Button>
                          <Button size="sm" variant="danger" onClick={() => handleDeleteChatbotClick(chatbot)}>Delete</Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {/* --- Add/Edit Chatbot Modals --- */}
          {isAddChatbotModalOpen && (
            <div className="modal-overlay">
              <div className="modal-content">
                <h2>Add New Chatbot</h2>
                {chatbotModalError && <p className="modal-error">{chatbotModalError}</p>}
                <form onSubmit={handleAddNewChatbotSubmit}>
                  <div className="modal-input-group">
                    <label>Page Identifier:</label>
                    <input
                      type="text"
                      name="page"
                      value={newChatbotData.page}
                      onChange={handleAddChatbotInputChange}
                      required
                      className="modal-input"
                    />
                  </div>
                  <div className="modal-input-group">
                    <label>State:</label>
                    <input
                      type="text"
                      name="state"
                      value={newChatbotData.state}
                      onChange={handleAddChatbotInputChange}
                      placeholder="e.g., workspace, production (will be lowercased)"
                      required
                      className="modal-input"
                    />
                  </div>
                  <div className="modal-input-group">
                    <label>Flow ID:</label>
                    <input
                      type="text"
                      name="flow_id"
                      value={newChatbotData.flow_id}
                      onChange={handleAddChatbotInputChange}
                      required
                      className="modal-input"
                    />
                  </div>
                  <div className="modal-button-group">
                    <button type="submit" disabled={isChatbotSubmitting} className="btn btn-primary">
                      {isChatbotSubmitting ? 'Saving...' : 'Save'}
                    </button>
                    <button type="button" onClick={handleCloseAddChatbotModal} disabled={isChatbotSubmitting} className="btn btn-secondary">
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {isEditChatbotModalOpen && editingChatbotData && (
            <div className="modal-overlay">
              <div className="modal-content">
                <h2>Edit Chatbot</h2>
                {chatbotModalError && <p className="modal-error">{chatbotModalError}</p>}
                <form onSubmit={handleUpdateChatbotSubmit}>
                  <div className="modal-input-group">
                    <label>Page:</label>
                    <input type="text" value={editingChatbotData.page} readOnly className="modal-input modal-input-readonly" />
                  </div>
                  <div className="modal-input-group">
                    <label>State:</label>
                    <input type="text" value={editingChatbotData.state} readOnly className="modal-input modal-input-readonly" />
                  </div>
                  <div className="modal-input-group">
                    <label>Flow ID:</label>
                    <input
                      type="text"
                      name="flow_id"
                      value={editingChatbotData.flow_id}
                      onChange={handleEditChatbotInputChange}
                      required
                      className="modal-input"
                    />
                  </div>
                  <div className="modal-button-group">
                    <button type="submit" disabled={isChatbotSubmitting} className="btn btn-primary">
                      {isChatbotSubmitting ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button type="button" onClick={handleCloseEditChatbotModal} disabled={isChatbotSubmitting} className="btn btn-secondary">
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Accordion Component */}
      {isSettingsInitialized && (
        <AccordionProvider>
          <AccordionComponent settingsManager={settingsManager} />
        </AccordionProvider>
      )}

    </div>
  );
};

export default ChatbotManagementPage;
