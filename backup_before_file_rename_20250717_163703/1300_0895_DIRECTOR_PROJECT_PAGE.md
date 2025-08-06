# Director Project Page Documentation (0895)

## Overview

The Director Project page provides functionality related to project oversight, portfolio management, and strategic project decision-making for directors. It has been fully migrated to use webpack for module bundling and follows a modular architecture pattern similar to other migrated pages like Safety (2700). All previous 404 and UI display issues (missing status buttons, page title, and background image) have been resolved.

## File Structure

```
client/src/pages/0895-director-project/
├── 0895-index.js              # Main entry point
├── components/               # React components
│   └── 0895-director-project-page.js  # Main page component
└── css/                     # Page-specific CSS (if needed, often common CSS is used)
    └── 0895-pages-style.css # Example page-specific styles (located in common/css/pages)

# Note: HTML template (0895-director-project.html) is in client/public/pages/0895-director-project/
# Note: Webpack config entry is in client/config/webpack.config.js
# Note: CSS is located in client/src/common/css/pages/0895-director-project/
```

## UI Layout

### Background Image

The background image is now implemented directly within the `0895-director-project-page.js` component using an inline style, importing the image directly. This aligns with the standardized approach for background images on migrated pages.

### Core Layout Elements

The page follows the standard layout pattern with fixed-position elements:

1. **Navigation Container (`.A-0895-navigation-container`):** Bottom center, contains State Buttons ("Agents", "Upsert", "Workspace") and the Title Button ("Director Project").
2. **Action Button Container (`.A-0895-button-container`):** Above navigation, centered, contains Modal Trigger Buttons specific to the active state. All modal buttons should have the title "To be customised".
3. **Accordion Toggle Button (`#toggle-accordion`):** Top right, toggles the accordion menu.
4. **Logout Button (`#logout-button`):** Bottom left.
5. **Accordion Menu (`.menu-container`):** Top right, contains the accordion content.

*(CSS classes like `.A-0895-...` follow the pattern established in other pages, using the page number prefix)*

### Modal Positioning

Uses the standard modal overlay and container styles defined in common CSS.

```css
/* Common modal styles apply */
.modal-container { /* Centered */ }
.modal-overlay { /* Full screen overlay */ }
```

## Webpack Configuration

The Director Project page is included in the main webpack configuration (`client/config/webpack.config.js`). It is configured to output its HTML file directly to the `dist2/` directory, and its JavaScript bundle is handled by the main entry point.

```javascript
// client/config/webpack.config.js (Excerpt)
entry: {
  main: "./client/src/main.js", // Main entry point for the React application
  // ... other entries
},
plugins: [
  // ... other plugins
  // HtmlWebpackPlugin for 0895-director-project.html
  new HtmlWebpackPlugin({
    template: "client/public/pages/0895-director-project/0895-director-project.html",
    filename: "0895-director-project.html", // Output directly to dist2/
    chunks: ["main"], // Linked to the main bundle
  }),
  // ...
],
```

## Components

### Director Project Page Component

The main page component (`client/src/pages/0895-director-project/components/0895-director-project-page.js`) manages layout, state, and integrates common components like the accordion.

```javascript
// client/src/pages/0895-director-project/components/0895-director-project-page.js (Simplified Structure)
import React, { useState, useEffect } from 'react';
import { AccordionProvider } from '@modules/accordion/context/0200-accordion-context';
import { AccordionComponent } from '@modules/accordion/0200-accordion-component';
import settingsManager from '@common/js/ui/0200-ui-display-settings';
import projectBackgroundImage from '@public/assets/default/0895.png'; // Background image import
import "../../../common/css/pages/0895-director-project/0895-pages-style.css"; // Page-specific CSS
// ... import modal components if applicable

const DirectorProjectPage = () => {
  const [currentState, setCurrentState] = useState(null); // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] = useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      try {
        await settingsManager.initialize();
        // Removed settingsManager.applySettings() as it causes conflicts
        setIsSettingsInitialized(true);
      } catch (error) {
        console.error("0895 DirectorProjectPage: Error initializing settings:", error);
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
    console.log("TODO: Open 0895 Director Project modal:", modalTarget);
    // Add logic to handle 0895 modals later
  };

  // Logout handler using the global function
  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };

  const pageBackgroundStyle = {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100vh",
    backgroundImage: `url(${projectBackgroundImage})`,
    backgroundSize: "cover",
    backgroundPosition: "center bottom",
    backgroundRepeat: "no-repeat",
    zIndex: -1,
  };

  return (
    <div className="director-project-page" style={pageBackgroundStyle}>
      <div className="content-wrapper">
        <div className="main-content">
          {/* Navigation Container */}
          <div className="A-0895-navigation-container">
            <div className="A-0895-nav-row">
              {/* State buttons */}
              <button
                type="button"
                className={`state-button ${currentState === "agents" ? "active" : ""}`}
                onClick={() => handleStateChange("agents")}
              >
                Agents
              </button>
              <button
                type="button"
                className={`state-button ${currentState === "upsert" ? "active" : ""}`}
                onClick={() => handleStateChange("upsert")}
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
            <button className="nav-button primary">Director Project</button>
          </div>

          {/* Button container */}
          <div
            className={`page-button-container ${isButtonContainerVisible ? "visible" : ""}`}
          >
            {/* Action buttons */}
            {currentState === "upsert" && (
              <>
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-0895-01-01-modal-upsert-url")
                  }
                  data-modal-target="A-0895-01-01-modal-upsert-url"
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-0895-01-02-modal-upsert-pdf")
                  }
                  data-modal-target="A-0895-01-02-modal-upsert-pdf"
                >
                  To be customised
                </button>
              </>
            )}
            {currentState === "agents" && (
              <>
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-0895-03-01-modal-minutes-compile")
                  }
                  data-modal-target="A-0895-03-01-modal-minutes-compile"
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-0895-03-02-modal-method-statmt")
                  }
                  data-modal-target="A-0895-03-02-modal-method-statmt"
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-0895-03-03-modal-risk-assess")
                  }
                  data-modal-target="A-0895-03-03-modal-risk-assess"
                >
                  To be customised
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <button
                type="button"
                className="modal-trigger-button"
                onClick={() => handleModalClick("developmentModal")}
                data-modal-target="developmentModal"
              >
                To be customised
              </button>
            )}
          </div>
        </div>{" "}
        {/* Close main-content */}
        {/* Chatbot Containers */}
        <div className="chatbot-container">
          {currentState === "workspace" && <DirectorProjectWorkspaceChatbot />}
          {currentState === "upsert" && <DirectorProjectUpsertChatbot />}
          {currentState === "agents" && <DirectorProjectAgentChatbot />}
        </div>
      </div>{" "}
      {/* Close content-wrapper */}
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
        className="A-0895-logout-button"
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
      {/* Modal container */}
      <div id="A-0895-modal-container" className="modal-container-root">
        {/* TODO: Implement modal rendering based on 0895 system */}
      </div>
      {/* Optional Error Display */}
      {/* <div id="error-display"></div> */}
    </div> // Close director-project-page div
  );
};

export const DirectorProjectPage = DirectorProjectPageComponent; // Updated export name
```

### Modal System

If the Director Project page requires modals, it should integrate with the common modal system (`modal-context`, `BaseModal`) or implement its own modals following similar patterns as the Safety (2700) or Inspection (2075) pages. Buttons triggering these modals must have `title="To be customised"`.

## State Management

- Primarily uses React's local state (`useState`) for UI control (e.g., `currentState`, `isMenuVisible`).
- Integrates with `settingsManager` for UI display settings fetched during initialization.
- May use React Context if complex state needs to be shared across multiple director-project-specific components.

## Authentication

- Relies on the application's global authentication mechanism (likely Supabase via `auth.js` and potentially checked within the `useEffect` hook).

## Development

Run the development server using the standard command:

```bash
cd client
npm run dev
```

Access the page typically via `http://localhost:3003/0895-director-project.html`.

## Build

Build for production using the standard command:

```bash
cd client
npm run build
```

## Migration Notes

The Director Project page (0895) has been created following the Webpack/React structure established by pages like Safety (2700) and Inspection (2075). It functions as a Single Page Application (SPA) within the broader multi-page application context, with React Router handling its internal routing. Key aspects include:

1. React component-based structure (`0895-director-project-page.js`). The background image is now handled directly within this component.
2. Webpack entry point (`client/src/main.js`) managing imports and rendering, with `0895-director-project.html` being a template that loads the main bundle.
3. Integration with the common accordion module (`AccordionComponent`).
4. Use of `settingsManager` for UI settings initialization, with the `applySettings()` call removed from the component's `useEffect` hook to prevent conflicts.
5. Standard layout with fixed navigation ("Agents", "Upsert", "Workspace"), action buttons, and toggles.
6. Relies on common CSS for base styles, background, and modals. Page-specific styles are in `client/src/common/css/pages/0895-director-project/0895-pages-style.css`, and are explicitly imported into the main component.
7. Resolution of initial 404 error by correcting `HtmlWebpackPlugin` filename in `webpack.config.js` and uncommenting the React Router route in `client/src/index.js`.
8. Resolution of UI display issues (missing buttons/title) by removing `settingsManager.applySettings()` from the component, importing page-specific CSS, and standardizing logout button/modal container class names/IDs.

## Future Improvements

1. Implement specific modals required for project direction (ensure buttons have `title="To be customised"`).
2. Add data fetching for project portfolios, statuses, etc.
3. Implement state management for project data if needed.
4. Refine UI/UX based on specific director workflows.
5. Add relevant unit/integration tests.
