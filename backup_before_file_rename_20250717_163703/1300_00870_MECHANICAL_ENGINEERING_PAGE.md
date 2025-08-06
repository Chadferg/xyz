# Mechanical Engineering Page Documentation

## Overview

The Mechanical Engineering page provides functionality related to mechanical design, analysis, and documentation. It is now a React component fully integrated into the Single-Page Application (SPA) architecture, utilizing the main webpack bundle and client-side routing.

## File Structure

```
client/src/pages/00870-mechanical-engineering/
├── components/               # React components
│   └── 00870-mechanical-engineering-page.js  # Main page component
└── css/                     # Page-specific CSS
    └── 00870-pages-style.css # Page-specific styles (located in common/css/pages)
```

## UI Layout

### Background Image

The page utilizes the common background image system defined in base CSS (`client/src/common/css/base/0200-all-base.css`) and implemented via the `0870-background.js` component.

```javascript
// client/src/pages/0870-mechanical-engineering/components/0870-background.js
import React from "react";
// Assuming the image exists at this path based on convention
import backgroundImageUrl from "../../../../public/assets/mining/0870.png";

const Background0870 = () => {
  return (
    <div className="bg-container">
      <img id="bg-image" src={backgroundImageUrl} alt="Background" />
    </div>
  );
};

export default Background0870;
```

### Core Layout Elements

The page follows the standard layout pattern with fixed-position elements:

1. **Navigation Container (`.A-0870-navigation-container`):** Bottom center, contains State Buttons (`Agents`, `Upsert`, `Workspace`) and the Title Button ("Mechanical Engineering").
2. **Action Button Container (`.A-0870-button-container`):** Above navigation, centered, contains Modal Trigger Buttons specific to the active state.
3. **Accordion Toggle Button (`#toggle-accordion`):** Top right, toggles the accordion menu.
4. **Logout Button (`#logout-button`):** Bottom left.
5. **Accordion Menu (`.menu-container`):** Top right, contains the accordion content.

_(CSS classes like `.A-0870-...` follow the pattern established in other pages, using the page number prefix)_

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

The Mechanical Engineering page is included in the main webpack configuration (`client/config/webpack.config.js`):

```javascript
// client/config/webpack.config.js (Excerpt)
entry: {
  // ... other entries
  "mechanical-engineering": './client/src/pages/0870-mechanical-engineering/0870-index.js',
  // ...
},
plugins: [
  // ... other plugins
  new HtmlWebpackPlugin({
    template: './client/public/pages/0870-mechanical-engineering/0870-mechanical-engineering.html', // Path to the HTML template
    filename: 'pages/0870-mechanical-engineering/0870-mechanical-engineering.html', // Output path
    chunks: ['mechanical-engineering'], // Link the 'mechanical-engineering' bundle
  }),
  // ...
],
```

## Components

### Mechanical Engineering Page Component

The main page component (`client/src/pages/0870-mechanical-engineering/components/0870-mechanical-engineering-page.js`) manages layout, state, and integrates common components like the accordion.

```javascript
// client/src/pages/0870-mechanical-engineering/components/0870-mechanical-engineering-page.js (Simplified Structure)
import React, { useState, useEffect } from "react";
import Background0870 from "./0870-background";
import { AccordionProvider } from "@modules/accordion/context/0200-accordion-context";
import { AccordionComponent } from "@modules/accordion/0200-accordion-component";
import settingsManager from "@common/js/ui/0200-ui-display-settings";
// ... import modal components if applicable

const MechanicalEngineeringPage = () => {
  const [currentState, setCurrentState] = useState(null); // Example initial state (null)
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);

  useEffect(() => {
    const init = async () => {
      console.log("0870 MechanicalEngineeringPage: Initializing...");
      try {
        await settingsManager.initialize();
        setIsSettingsInitialized(true);
        console.log("0870 MechanicalEngineeringPage: Settings Initialized.");
        // Add auth check here if needed
      } catch (error) {
        console.error(
          "0870 MechanicalEngineeringPage: Error initializing settings:",
          error
        );
      }
    };
    init();
  }, []);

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

  const handleToggleAccordion = () => {
    setIsMenuVisible(!isMenuVisible);
  };

  const handleModalClick = (modalTarget) => {
    console.log("TODO: Open 0870 Mechanical Engineering modal:", modalTarget);
  };

  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };

  return (
    <div className="mechanical-engineering-page">
      <Background0870 />
      <div className="content-wrapper">
        <div className="main-content">
          {/* Action Buttons Container (conditionally render buttons based on currentState) */}
          <div
            className={`A-0870-button-container ${
              isButtonContainerVisible ? "visible" : ""
            }`}
          >
            {currentState === "upsert" && (
              <>
                <button
                  type="button"
                  className="A-0870-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-0870-01-01-modal-upsert-url")
                  }
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="A-0870-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-0870-01-02-modal-upsert-pdf")
                  }
                >
                  To be customised
                </button>
              </>
            )}
            {currentState === "agents" && (
              <>
                <button
                  type="button"
                  className="A-0870-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-0870-03-01-modal-minutes-compile")
                  }
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="A-0870-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-0870-03-02-modal-method-statmt")
                  }
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="A-0870-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-0870-03-03-modal-risk-assess")
                  }
                >
                  To be customised
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <button
                type="button"
                className="A-0870-modal-trigger-button"
                onClick={() => handleModalClick("developmentModal")}
              >
                To be customised
              </button>
            )}
          </div>

          {/* Navigation Container */}
          <div className="A-0870-navigation-container">
            <div className="A-0870-nav-row">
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
              Mechanical Engineering
            </button>
          </div>

          {/* Accordion Toggle */}
          <button
            id="toggle-accordion"
            onClick={handleToggleAccordion}
            className="A-0870-accordion-toggle"
          >
            ☰
          </button>

          {/* Logout Button */}
          <button
            id="logout-button"
            onClick={handleLogout}
            className="A-0870-logout-button"
          >
            {/* SVG Icon */}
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
          <div
            id="A-0870-modal-container"
            className="modal-container-root"
          ></div>
        </div>
      </div>
    </div>
  );
};

export default MechanicalEngineeringPage;
```

### Modal System

If the Mechanical Engineering page requires modals, it should integrate with the common modal system (`modal-context`, `BaseModal`) or implement its own modals following similar patterns as the Safety (2700) or Inspection (2075) pages.

## State Management

- Primarily uses React's local state (`useState`) for UI control (e.g., `currentState`, `isMenuVisible`).
- Integrates with `settingsManager` for UI display settings fetched during initialization.
- May use React Context if complex state needs to be shared across multiple mechanical-engineering-specific components (e.g., for modal data).

## Authentication

- Relies on the application's global authentication mechanism (likely Supabase via `auth.js` and potentially checked within the `useEffect` hook).

## Development

Run the development server using the standard command:

```bash
cd client
npm run dev
```

Access the page typically via `http://localhost:8093/pages/0870-mechanical-engineering/0870-mechanical-engineering.html`. (Note: Port might differ based on `webpack.config.js`)

## Build

Build for production using the standard command:

```bash
cd client
npm run build
```

## Migration Notes

The Mechanical Engineering page (0870) has been created based on the Webpack/React structure, following the patterns established by pages like Construction (0300), Safety (2700) and Inspection (2075). Key aspects include:

1. React component-based structure (`0870-mechanical-engineering-page.js`, `0870-background.js`).
2. Webpack entry point (`0870-index.js`) managing imports and rendering.
3. Integration with the common accordion module (`AccordionComponent`).
4. Use of `settingsManager` for UI settings initialization.
5. Standard layout with fixed navigation, action buttons, and toggles.
6. Relies on common CSS for base styles, background, and modals.

## Future Improvements

1. Integrate specific mechanical-engineering-related modals.
2. Add data fetching for mechanical designs/documents.
3. Implement state management for design data if needed.
4. Refine UI/UX based on specific mechanical engineering workflows.
5. Add relevant unit/integration tests.
