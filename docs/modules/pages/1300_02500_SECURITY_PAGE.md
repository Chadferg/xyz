# Security Page Documentation

## Overview

The Security page provides functionality related to security monitoring, access control management, and incident response. It is now a React component fully integrated into the Single-Page Application (SPA) architecture, utilizing the main webpack bundle and client-side routing.

## File Structure

```
client/src/pages/02500-security/
├── components/               # React components
│   └── 02500-security-page.js  # Main page component
└── css/                     # Page-specific CSS
    └── 02500-pages-style.css # Page-specific styles
```

## UI Layout

### Background Image

The page uses a background image defined via the `.page-background` CSS class.

### Core Layout Elements

The page follows the standard layout pattern with fixed-position elements:

1. **Navigation Container (`.A-02500-navigation-container`):** Bottom center, contains State Buttons (`Agents`, `Upsert`, `Workspace`) and the Title Button ("Security").
2. **Action Button Container (`.A-02500-button-container`):** Above navigation, centered, contains Modal Trigger Buttons specific to the active state. All modal buttons have the title "To be customised".
3. **Accordion Toggle Button (`#toggle-accordion`):** Top right, toggles the accordion menu.
4. **Logout Button (`#logout-button`):** Bottom left.
5. **Accordion Menu (`.menu-container`):** Top right, contains the accordion content.

*(CSS classes like `.A-02500-...` follow the pattern established in other pages, using the page number prefix)*

### Modal Positioning

Uses the standard modal overlay and container styles defined in common CSS.

```css
/* Common modal styles apply */
.modal-container { /* Centered */ }
.modal-overlay { /* Full screen overlay */ }
```

## Webpack Configuration

The Security page is now part of the main Single-Page Application (SPA) bundle and does not have its own dedicated webpack configuration, entry point, or HTML plugin. It is rendered by the main `client/src/index.js` entry point and routed via `react-router-dom` in `client/src/App.js`.

## Components

### Security Page Component

The main page component (`client/src/pages/02500-security/components/02500-security-page.js`) manages layout, state, and integrates common components like the accordion.

```javascript
// client/src/pages/02500-security/components/02500-security-page.js (Simplified Structure)
import React, { useState, useEffect } from "react";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component";
import settingsManager from "@common/js/ui/00100-ui-display-settings";
// ... import modal components if applicable

const SecurityPage = () => {
  const [currentState, setCurrentState] = useState(null); // Example initial state (null)
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [isMenuVisible, setIsMenuVisible] = useState(false);

  useEffect(() => {
    const init = async () => {
      console.log("02500 SecurityPage: Initializing...");
      try {
        await settingsManager.initialize();
        setIsSettingsInitialized(true);
        console.log("02500 SecurityPage: Settings Initialized.");
        // Add auth check here if needed
      } catch (error) {
        console.error("02500 SecurityPage: Error initializing settings:", error);
      }
    };
    init();
  }, []);

  const handleStateChange = (newState) => {
    setCurrentState(newState);
    // Logic to show/hide action buttons based on state
  };

  const handleToggleAccordion = () => {
    setIsMenuVisible(!isMenuVisible);
  };

  // ... other handlers (logout, modal triggers)

  return (
    <div className="page-background">
      <div className="content-wrapper">
        <div className="main-content">
          {/* Action Buttons Container (conditionally render buttons based on currentState) */}
          <div className="A-02500-button-container">
            {currentState === "upsert" && (
              <>
                <button className="A-02500-modal-trigger-button">
                  To be customised
                </button>
                <button className="A-02500-modal-trigger-button">
                  To be customised
                </button>
              </>
            )}
            {currentState === "agents" && (
              <>
                <button className="A-02500-modal-trigger-button">
                  To be customised
                </button>
                <button className="A-02500-modal-trigger-button">
                  To be customised
                </button>
                <button className="A-02500-modal-trigger-button">
                  To be customised
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <button className="A-02500-modal-trigger-button">
                To be customised
              </button>
            )}
          </div>

          {/* Navigation Container */}
          <div className="A-02500-navigation-container">
            <div className="A-02500-nav-row">
              <button
                onClick={() => handleStateChange("agents")}
                className={`state-button ${
                  currentState === "agents" ? "active" : ""
                }`}
              >
                Agents
              </button>
              <button
                onClick={() => handleStateChange("upsert")}
                className={`state-button ${
                  currentState === "upsert" ? "active" : ""
                }`}
              >
                Upsert
              </button>
              <button
                onClick={() => handleStateChange("workspace")}
                className={`state-button ${
                  currentState === "workspace" ? "active" : ""
                }`}
              >
                Workspace
              </button>
            </div>
            <button className="nav-button primary">Security</button>
          </div>

          {/* Accordion Toggle */}
          <button
            id="toggle-accordion"
            onClick={handleToggleAccordion}
            className="A-02500-accordion-toggle"
          >
            ☰
          </button>

          {/* Logout Button */}
          <button id="logout-button" className="A-02500-logout-button">
            Logout
          </button>

          {/* Accordion Menu */}
          {isSettingsInitialized && (
            <div className={`menu-container ${isMenuVisible ? "visible" : ""}`}>
              <AccordionProvider>
                <AccordionComponent settingsManager={settingsManager} />
              </AccordionProvider>
            </div>
          )}

          {/* Modal Container */}
          <div id="A-02500-modal-container" className="modal-container-root"></div>
        </div>
      </div>
    </div>
  );
};

export default SecurityPage;
```

## Development

Run the development server using the standard command:

```bash
cd client
npm run dev
```

Access the page typically via `http://localhost:8093/pages/2500-security/2500-security.html`.

## Build

Build for production using the standard command:

```bash
cd client
npm run build
```

## Migration Notes

The Security page (02500) has been fully migrated to the Single-Page Application (SPA) architecture. All previous migration notes are now complete.

## Future Improvements

1. Integrate specific security-related modals (e.g., user management, permission settings, log viewers).
2. Add data fetching for security events or configurations.
3. Implement state management for security data if needed.
4. Refine UI/UX based on specific security workflows.
5. Add relevant unit/integration tests.
