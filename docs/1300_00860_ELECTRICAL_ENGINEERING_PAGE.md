# 0860 Electrical Engineering Page Documentation

## Overview

The Electrical Engineering page provides functionality related to electrical engineering management, progress tracking, and resource allocation. It is now a React component fully integrated into the Single-Page Application (SPA) architecture, utilizing the main webpack bundle and client-side routing.

## File Structure

```
client/src/pages/00860-electrical-engineering/
├── components/               # React components
│   └── 00860-electrical-engineering-page.js  # Main page component
└── css/                     # Page-specific CSS
    └── 00860-pages-style.css # Page-specific styles
```

## UI Layout

### Background Image

The page uses a background image defined via the `.page-background` CSS class.

### Core Layout Elements

The page follows the standard layout pattern with fixed-position elements:

1. **Navigation Container (`.A-00860-navigation-container`):** Bottom center, contains State Buttons (`Agents`, `Upsert`, `Workspace`) and the Title Button ("Electrical Engineering").
2. **Action Button Container (`.A-00860-button-container`):** Centered vertically and horizontally, contains Modal Trigger Buttons specific to the active state. All modal buttons currently display "To be customised".
3. **Accordion Toggle Button (`#toggle-accordion`):** Top right, toggles the accordion menu.
4. **Logout Button (`#logout-button`):** Bottom left.
5. **Accordion Menu (`.menu-container`):** Top right, contains the accordion content.

_(CSS classes like `.A-00860-...` follow the pattern established in other pages, using the page number prefix)_

### Modal Positioning

Uses the standard modal overlay and container styles defined in common CSS.

```css
/* Common modal styles apply */
.modal-container {
  /* Centered */
}
.modal-overlay {
  /* Full screen overlay */
}
```

## Webpack Configuration

The Electrical Engineering page is now part of the main Single-Page Application (SPA) bundle and does not have its own dedicated webpack configuration, entry point, or HTML plugin. It is rendered by the main `client/src/index.js` entry point and routed via `react-router-dom` in `client/src/App.js`.

## Components

### Electrical Engineering Page Component

The main page component (`client/src/pages/00860-electrical-engineering/components/00860-electrical-engineering-page.js`) manages layout, state, and integrates common components like the accordion.

```javascript
// client/src/pages/00860-electrical-engineering/components/00860-electrical-engineering-page.js (Structure)
import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00100-ui-display-settings.js";
// TODO: Import 0860-electrical-engineering specific modal handlers/system if needed

const ElectricalEngineeringPageComponent = () => {
  const [currentState, setCurrentState] = useState(null); // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  // TODO: Add state for modal management if needed

  useEffect(() => {
    const init = async () => {
      console.log("[ElectricalEngineeringPage DEBUG] useEffect init started.");
      try {
        await settingsManager.initialize();
        setIsSettingsInitialized(true);
        console.log("[ElectricalEngineeringPage DEBUG] Settings Initialized.");
        // Add auth check here if needed
      } catch (error) {
        console.error(
          "[ElectricalEngineeringPage DEBUG] Error initializing settings:",
          error
        );
      }
    };
    init();
  }, []);

  // Effect for button visibility animation
  useEffect(() => {
    setIsButtonContainerVisible(false);
    const timer = setTimeout(() => {
      setIsButtonContainerVisible(true);
    }, 100);
    return () => clearTimeout(timer);
  }, [currentState]);

  const handleStateChange = (newState) => {
    setCurrentState(newState);
  };

  // Placeholder for modal click handler
  const handleModalClick = (modalTarget) => {
    console.log("TODO: Open 0860 Electrical Engineering modal:", modalTarget);
    // Add logic to handle 0860 modals later
  };

  // Logout handler
  const handleLogout = () => {
    /* ... */
  };

  return (
    <div className="page-background">
      <div className="content-wrapper">
        <div className="main-content">
          {/* Navigation Container */}
          <div className="A-00860-navigation-container">
            <div className="A-00860-nav-row">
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
            <button className="nav-button primary">
              Electrical Engineering
            </button>
          </div>

          {/* Button container */}
          <div
            className={`A-00860-button-container ${
              isButtonContainerVisible ? "visible" : ""
            }`}
          >
            {/* Action buttons matching 2075 structure */}
            {currentState === "upsert" && <> /* Buttons */ </>}
            {currentState === "agents" && <> /* Buttons */ </>}
            {currentState === "workspace" && <button>To be customised</button>}
          </div>
        </div>
      </div>
      {/* Accordion Component */}
      {isSettingsInitialized ? (
        <AccordionProvider>
          <AccordionComponent settingsManager={settingsManager} />
        </AccordionProvider>
      ) : (
        <p>Loading Accordion...</p>
      )}
      {/* Logout Button */}
      <button
        id="logout-button"
        onClick={handleLogout}
        className="A-00860-logout-button"
      >
        {" "}
        /* SVG Icon */{" "}
      </button>
      {/* Modal container */}
      <div id="A-00860-modal-container" className="modal-container-root"></div>
    </div>
  );
};

export const ElectricalEngineeringPage = ElectricalEngineeringPageComponent;
```

### Modal System

If the Electrical Engineering page requires modals, it should integrate with the common modal system (`modal-context`, `BaseModal`) or implement its own modals following similar patterns as the Safety (2700) or Inspection (2075) pages. The current modal trigger buttons are placeholders.

## State Management

- Primarily uses React's local state (`useState`) for UI control (e.g., `currentState`, `isButtonContainerVisible`).
- Integrates with `settingsManager` for UI display settings fetched during initialization.
- May use React Context if complex state needs to be shared across multiple electrical-engineering-specific components (e.g., for modal data).

## Authentication

- Relies on the application's global authentication mechanism (likely Supabase via `auth.js` and potentially checked within the `useEffect` hook).

## Development

Run the development server using the standard command:

```bash
npm run dev
```

## Build

Build for production using the standard command:

```bash
npm run build
```

## Migration Notes

The Electrical Engineering page (00860) has been fully migrated to the Single-Page Application (SPA) architecture. All previous migration notes are now complete.

## Future Improvements

1. Integrate specific electrical-engineering-related modals (e.g., schematics viewer, component management). The current buttons are placeholders ("To be customised").
2. Add data fetching for electrical engineering projects/tasks.
3. Implement state management for project data if needed.
4. Refine UI/UX based on specific electrical engineering workflows.
5. Add relevant unit/integration tests.
