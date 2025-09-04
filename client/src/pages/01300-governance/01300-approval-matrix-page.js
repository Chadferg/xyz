// ============================================================================
// 01300-APPROVAL-MATRIX-PAGE.JS
// Simple page implementation following the Simpler Page Implementation Guide
// ============================================================================

import React, { useState, useEffect } from "react";

// MANDATORY: Core imports for ALL simpler pages
import { AccordionComponent } from "../../modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "../../modules/accordion/context/00200-accordion-context.js";
import settingsManager from "../../common/js/ui/00200-ui-display-settings.js";

// Import Approval Matrix Component
import ApprovalMatrixManager from "./components/01300-01-approval-matrix.js";

const ApprovalMatrixPage = () => {
  // MANDATORY: Settings manager state
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [activeTab, setActiveTab] = useState("matrices");

  // MANDATORY: Settings manager initialization
  useEffect(() => {
    console.log("[ApprovalMatrixPage] Component mounting - setting title and initializing settings");
    document.title = "Approval Matrix Management";

    // Set page name for Accordion system
    window.pageName = "01300-approval-matrix-page";

    const initSettings = async () => {
      try {
        console.log("[ApprovalMatrixPage] Initializing settings manager...");
        if (!settingsManager) {
          console.warn("[ApprovalMatrixPage] Settings manager is not available");
          setIsSettingsInitialized(true);
          return;
        }
        await settingsManager.initialize();
        console.log("[ApprovalMatrixPage] Settings manager initialized");

        try {
          await settingsManager.applySettings();
          console.log("[ApprovalMatrixPage] Settings applied successfully");
        } catch (applyError) {
          console.warn(
            "[ApprovalMatrixPage] Could not apply settings, using defaults:",
            applyError
          );
        }
        setIsSettingsInitialized(true);
      } catch (err) {
        console.error("[ApprovalMatrixPage] Error initializing settings:", {
          message: err.message,
          stack: err.stack,
          name: err.name,
        });
        setIsSettingsInitialized(true); // Still set to true to show page with defaults
      }
    };

    initSettings();

    // Cleanup function
    return () => {
      console.log("[ApprovalMatrixPage] Component unmounting");
      window.pageName = null;
    };
  }, []);

  return (
    <div className="page-container" style={{
      padding: '20px',
      maxWidth: '1400px',
      margin: '0 auto',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", sans-serif'
    }}>
      {/* Page Header */}
      <div className="page-header" style={{
        marginBottom: '30px',
        textAlign: 'center',
        borderBottom: '2px solid #eee',
        paddingBottom: '20px'
      }}>
        <h1 style={{
          color: '#333',
          margin: '0 0 10px 0',
          fontSize: '2.5em',
          fontWeight: '300'
        }}>
          ⚙️ Approval Matrix Management
        </h1>
        <p style={{
          color: '#666',
          margin: '0',
          fontSize: '1.1em'
        }}>
          Configure and manage document approval workflows for the organization
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="tab-navigation" style={{
        marginBottom: '30px',
        borderBottom: '1px solid #ddd'
      }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0' }}>
          <button
            onClick={() => setActiveTab("matrices")}
            style={{
              padding: '12px 24px',
              border: 'none',
              background: activeTab === "matrices" ? '#007bff' : '#f8f9fa',
              color: activeTab === "matrices" ? 'white' : '#333',
              borderBottom: activeTab === "matrices" ? '3px solid #0056b3' : '3px solid transparent',
              cursor: 'pointer',
              fontSize: '16px',
              fontWeight: '500',
              transition: 'all 0.2s'
            }}
          >
            📊 Matrix Management
          </button>
          <button
            onClick={() => setActiveTab("settings")}
            style={{
              padding: '12px 24px',
              border: 'none',
              background: activeTab === "settings" ? '#007bff' : '#f8f9fa',
              color: activeTab === "settings" ? 'white' : '#333',
              borderBottom: activeTab === "settings" ? '3px solid #0056b3' : '3px solid transparent',
              cursor: 'pointer',
              fontSize: '16px',
              fontWeight: '500',
              transition: 'all 0.2s'
            }}
          >
            ⚙️ Configuration
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === "matrices" && (
          <div className="matrix-management" style={{ marginBottom: '30px' }}>
            <div style={{
              background: '#f8f9fa',
              padding: '20px',
              borderRadius: '8px',
              marginBottom: '20px'
            }}>
              <h3 style={{ margin: '0 0 10px 0', color: '#333' }}>
                📊 Manage Approval Matrices
              </h3>
              <p style={{ margin: '0', color: '#666' }}>
                Create, edit, and delete approval workflows. Configure approval levels, deadlines, and escalation rules.
              </p>
            </div>

            {/* Integrated Approval Matrix Component */}
            <div className="matrix-component-wrapper" style={{
              background: 'white',
              border: '1px solid #dee2e6',
              borderRadius: '8px',
              padding: '20px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
            }}>
              <ApprovalMatrixManager />
            </div>
          </div>
        )}

        {activeTab === "settings" && (
          <div className="matrix-settings" style={{ marginBottom: '30px' }}>
            <div style={{
              background: '#f8f9fa',
              padding: '20px',
              borderRadius: '8px',
              marginBottom: '20px'
            }}>
              <h3 style={{ margin: '0 0 10px 0', color: '#333' }}>
                ⚙️ Approval Matrix Settings
              </h3>
              <p style={{ margin: '0', color: '#666' }}>
                Configure global approval matrix settings and organizational defaults.
              </p>
            </div>

            <div className="settings-content" style={{
              background: 'white',
              border: '1px solid #dee2e6',
              borderRadius: '8px',
              padding: '30px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
            }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                <div className="setting-group">
                  <h4 style={{ color: '#333', marginBottom: '15px' }}>🔧 General Settings</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <input type="checkbox" defaultChecked />
                      Enable auto-escalation for overdue approvals
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <input type="checkbox" defaultChecked />
                      Send email notifications for status changes
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <input type="checkbox" />
                      Require approval reasons for rejections
                    </label>
                  </div>
                </div>

                <div className="setting-group">
                  <h4 style={{ color: '#333', marginBottom: '15px' }}>⏰ Deadline Settings</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <label>
                      Default deadline (days):
                      <input type="number" defaultValue="7" style={{ marginLeft: '10px', width: '60px' }} />
                    </label>
                    <label>
                      Escalation after (days):
                      <input type="number" defaultValue="3" style={{ marginLeft: '10px', width: '60px' }} />
                    </label>
                    <label>
                      Reminder frequency (days):
                      <input type="number" defaultValue="1" style={{ marginLeft: '10px', width: '60px' }} />
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* MANDATORY: Accordion Integration */}
      {isSettingsInitialized ? (
        <AccordionProvider>
          <AccordionComponent settingsManager={settingsManager} />
        </AccordionProvider>
      ) : (
        <div style={{
          textAlign: 'center',
          padding: '20px',
          color: '#666'
        }}>
          Loading menu system...
        </div>
      )}

      {/* MANDATORY: Logout Button */}
      <button
        id="logout-button"
        onClick={() => {
          if (window.handleLogout) {
            window.handleLogout();
          } else {
            console.error("Global handleLogout function not found.");
          }
        }}
        className="logout-button"
        style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          width: '50px',
          height: '50px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #ff6b6b, #ee5a52)',
          color: 'white',
          border: 'none',
          cursor: 'pointer',
          boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
          zIndex: '6000',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '18px'
        }}
      >
        〈
      </button>
    </div>
  );
};

export default ApprovalMatrixPage;

// ============================================================================
// COMPONENT USAGE NOTES
// ============================================================================
/*
This component follows the SIMPLER PAGE IMPLEMENTATION GUIDE:

✅ ALL MANDATORY REQUIREMENTS MET:
- AccordionComponent import and integration ✓
- AccordionProvider import and wrapper ✓
- settingsManager import and initialization ✓
- isSettingsInitialized state variable ✓
- Proper async settings initialization in useEffect ✓
- Conditional accordion rendering ✓
- Logout button with styling ✓
- Console logging for debugging ✓
- document.title setting ✓
- window.pageName setting ✓

✅ TEMPLATE A (NO BACKGROUND IMAGE):
- No background image (approval matrix = utility page) ✓
- Simple page-container structure ✓
- Basic styling without complex theming ✓

✅ APPROVAL MATRIX INTEGRATION:
- Direct import of ApprovalMatrixManager ✓
- Clean integration without state conflicts ✓
- Tab-based navigation for different functionalities ✓
*/

// ============================================================================
