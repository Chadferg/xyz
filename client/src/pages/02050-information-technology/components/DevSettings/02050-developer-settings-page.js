/**
 * Developer Settings Page Component for Information Technology Section
 * Accessible through IT → Developer Settings accordion sub-button
 */

import React, { useState, useEffect } from "react";
import { 
  Card, 
  Typography, 
  Tabs, 
  Alert,
  Spin 
} from "antd";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import "../../../common/css/pages/02050-information-technology/02050-pages-style.css";

// Import Developer Settings Components
import DevSettingsIndex from './index.jsx';
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";

const { Title, Text } = Typography;
const { TabPane } = Tabs;

const DeveloperSettingsPage = () => {
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [error, setError] = useState(null);

  // Initialize settings manager
  useEffect(() => {
    const initSettings = async () => {
      try {
        console.log("[02050-DevSettings] Initializing settings manager...");
        if (!settingsManager) {
          console.warn("[02050-DevSettings] Settings manager is not available");
          setIsSettingsInitialized(true);
          return;
        }
        await settingsManager.initialize();
        console.log("[02050-DevSettings] Settings manager initialized");
        try {
          await settingsManager.applySettings();
          console.log("[02050-DevSettings] Settings applied successfully");
        } catch (applyError) {
          console.warn(
            "[02050-DevSettings] Could not apply settings, using defaults:",
            applyError
          );
        }
        setIsSettingsInitialized(true);
      } catch (err) {
        console.error("[02050-DevSettings] Error initializing settings:", {
          message: err.message,
          stack: err.stack,
          name: err.name,
        });
        setError("Failed to initialize settings: " + err.message);
        setIsSettingsInitialized(true);
      }
    };
    initSettings();
  }, []);

  // Get the themed background image path
  const backgroundImagePath = getThemedImagePath("02050.png");

  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Logout function not available.");
    }
  };

  return (
    <div
      className="developer-settings-page page-background"
      style={{
        backgroundImage: `url(${backgroundImagePath})`,
        backgroundSize: "cover",
        backgroundPosition: "center bottom",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed",
        minHeight: "100vh",
        width: "100%",
        position: "relative"
      }}
    >
      {/* Accordion Integration */}
      {isSettingsInitialized && (
        <AccordionProvider>
          <AccordionComponent settingsManager={settingsManager} />
        </AccordionProvider>
      )}

      {/* Main Content Area */}
      <div className="content-wrapper" style={{ position: 'relative', zIndex: 1, paddingTop: '20px' }}>
        <div style={{ padding: '0 20px' }}>
          <Card 
            className="page-card"
            title={
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <Title level={3} style={{ margin: 0, color: 'inherit' }}>Developer Settings</Title>
                  <Text type="secondary">Configuration and management tools for IT developers</Text>
                </div>
              </div>
            }
            extra={
              <button
                onClick={handleLogout}
                className="logout-button"
                style={{
                  position: 'relative',
                  bottom: 'auto',
                  right: 'auto',
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #ff6b6b, #ee5a52)',
                  color: 'white',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)',
                  zIndex: 6000,
                  transition: 'all 0.2s ease',
                }}
                aria-label="Logout"
                title="Logout"
              >
                <svg
                  className="icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16,17 21,12 16,7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
              </button>
            }
          >
            {error && (
              <Alert 
                message="Error" 
                description={error}
                type="error" 
                showIcon 
                style={{ marginBottom: '20px' }}
              />
            )}

            {isSettingsInitialized ? (
              <DevSettingsIndex />
            ) : (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <Spin size="large" />
                <div style={{ marginTop: '16px' }}>Loading developer settings...</div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default DeveloperSettingsPage;
