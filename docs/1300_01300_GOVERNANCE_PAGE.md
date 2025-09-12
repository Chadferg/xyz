# Governance Page Documentation

## Overview

The Governance page provides functionality related to corporate governance, compliance tracking, and policy management. It is now a React component fully integrated into the Single-Page Application (SPA) architecture, utilizing the main webpack bundle and client-side routing.

## File Structure

```
client/src/pages/01300-governance/
├── components/               # React components
│   └── 01300-governance-page.js # Main page component
└── css/                     # Page-specific CSS
    └── 01300-pages-style.css # Page-specific styles (located in common/css/pages)
```

## UI Layout

### Background Image

The page background image is implemented using an inline `backgroundImage` style on the main page component's root div. The image is imported directly into the component, and Webpack handles its resolution. This approach aligns with the working Home page implementation.

```javascript
// client/src/pages/1300-governance/components/1300-governance-page.js (Excerpt)
import React, { useState, useEffect } from "react";
// Import the default background image directly using a relative path
import governanceBackgroundImage from '@public/assets/default/1300.png';
// ... other imports

const GovernancePageComponent = () => {
  // ... state and effects

  // Inline style for background image
  const pageBackgroundStyle = {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100vh",
    backgroundImage: `url(${governanceBackgroundImage})`, // Use imported image
    backgroundSize: "cover",
    backgroundPosition: "center bottom",
    backgroundRepeat: "no-repeat",
    zIndex: -1, // Ensure it's behind content
  };

  return (
    <div className="governance-page" style={pageBackgroundStyle}> {/* Apply inline style */}
      {/* ... rest of the component */}
    </div>
  );
};

export const GovernancePage = GovernancePageComponent; // Updated export name
```

### Core Layout Elements

The page follows the standard layout pattern with fixed-position elements:

1. **Navigation Container (`.A-1300-navigation-container`):** Bottom center, contains State Buttons (`Agents`, `Upsert`, `Workspace`) and the Title Button ("Governance").
2. **Action Button Container (`.page-button-container`):** Above navigation, centered, contains Modal Trigger Buttons specific to the active state. All buttons have the title "To be customised". (Note: Class name standardized to `.page-button-container`)
3. **Accordion Toggle Button (`#toggle-accordion`):** Top right, toggles the accordion menu.
4. **Logout Button (`#logout-button`):** Bottom left.
5. **Accordion Menu (`.menu-container`):** Top right, contains the accordion content.

*(CSS classes like `.A-1300-...` follow the pattern established in other pages, using the page number prefix where appropriate, or standardized classes like `.page-button-container`)*

## Webpack Configuration

The Governance page is included in the main webpack configuration (`client/config/webpack.config.js`). The `HtmlWebpackPlugin` ensures the HTML file is generated in the `dist2` directory, and the `devServer.static` configuration is set up to serve these files directly.

```javascript
// client/config/webpack.config.js (Excerpt)
entry: {
  main: "./client/src/main.js", // Single entry point
  // ... other entries are now handled by the single main entry point
},
plugins: [
  // ... other plugins
  new HtmlWebpackPlugin({
    template: './client/public/pages/1300-governance/1300-governance.html', // Path to the HTML template
    filename: '1300-governance.html', // Output directly to dist2/1300-governance.html
    chunks: ['main'], // Link the 'main' bundle
  }),
  // ... HtmlWebpackPlugin for other pages
],
devServer: {
  // ... other devServer options
  historyApiFallback: false, // Disabled as pages are served directly
  static: [ // Configure static file serving with multiple directories
    {
      directory: path.resolve(__dirname, '../dist2'), // Serve files from dist2
      publicPath: '/', // Serve them under the root URL path
    },
    {
      directory: path.resolve(__dirname, '../dist2/assets'), // Serve assets from dist2/assets
      publicPath: '/assets', // Serve them under the /assets URL path
    },
  ],
  // ... proxy configuration
},
```

## Components

### Governance Page Component

The main page component (`client/src/pages/1300-governance/components/1300-governance-page.js`) manages layout, state, and integrates common components like the accordion. It now includes the background image styling inline.

```javascript
// client/src/pages/1300-governance/components/1300-governance-page.js (Simplified Structure)
import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/0200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/0200-accordion-context.js";
import settingsManager from "@common/js/ui/0200-ui-display-settings.js";
// Import the default background image directly using a relative path for governance page
import governanceBackgroundImage from '@public/assets/default/1300.png';
// Import CSS
import "../../../common/css/pages/1300-governance/1300-pages-style.css"; // Added CSS import
// Import Chatbots
import FlowiseChatbot130001 from "./chatbots/1300-01-workspace-flowise.js";
import FlowiseChatbot130002 from "./chatbots/1300-02-upsert-flowise.js";
// TODO: Import 1300-governance specific modal handlers/system if needed

const GovernancePageComponent = () => {
  const [currentState, setCurrentState] = useState(null);
  const [isButtonContainerVisible, setIsButtonContainerVisible] = useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  // TODO: Add state for modal management if needed

  useEffect(() => {
    console.log("[GovernancePage DEBUG] useEffect init started.");
    const init = async () => {
      console.log("[GovernancePage DEBUG] useEffect init started.");
      try {
        console.log("[GovernancePage DEBUG] BEFORE settingsManager.initialize()");
        await settingsManager.initialize();
        console.log("[GovernancePage DEBUG] AFTER settingsManager.initialize()");
        await settingsManager.applySettings();
        console.log("[GovernancePage DEBUG] Settings applied.");
        console.log("[GovernancePage DEBUG] BEFORE setIsSettingsInitialized(true)");
        setIsSettingsInitialized(true);
        console.log("[GovernancePage DEBUG] AFTER setIsSettingsInitialized(true)");
      } catch (error) {
        console.error("[GovernancePage DEBUG] Error during settings initialization:", error);
        console.error("[GovernancePage DEBUG] Error Name:", error?.name);
        console.error("[GovernancePage DEBUG] Error Message:", error?.message);
        console.error("[GovernancePage DEBUG] Error Stack:", error?.stack);
      }
    };

    console.log("[GovernancePage DEBUG] Calling init() function...");
    init();
    console.log("[GovernancePage DEBUG] Called init() function.");

    // Auth listener setup (Keep commented out for now)
    /* ... */

    // Cleanup function
    return () => {
      /* ... */
    };
  }, []);

  useEffect(() => {
    setIsButtonContainerVisible(false);
    const timer = setTimeout(() => {
      setIsButtonContainerVisible(true);
    }, 100);
    return () => clearTimeout(timer);
  }, [currentState]);

  const handleStateChange = (newState) => {
    setCurrentState(prevState => prevState === newState ? null : newState);
  };

  const handleModalClick = (modalTarget) => {
    console.log("TODO: Open 1300 Governance modal:", modalTarget);
  };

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
    backgroundImage: `url(${governanceBackgroundImage})`,
    backgroundSize: "cover",
    backgroundPosition: "center bottom",
    backgroundRepeat: "no-repeat",
    zIndex: -1,
  };

  return (
    <div className="governance-page" style={pageBackgroundStyle}>
      <div className="content-wrapper">
        <div className="main-content">
          <div className="A-1300-navigation-container">
            <div className="A-1300-nav-row">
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
            <button className="nav-button primary">Governance</button>
          </div>

          <div
            className={`page-button-container ${isButtonContainerVisible ? "visible" : ""}`}
          >
            {currentState === "upsert" && (
              <>
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-1300-01-01-modal-upsert-url")
                  }
                  data-modal-target="A-1300-01-01-modal-upsert-url"
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-1300-01-02-modal-upsert-pdf")
                  }
                  data-modal-target="A-1300-01-02-modal-upsert-pdf"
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
                    handleModalClick("A-1300-03-01-modal-minutes-compile")
                  }
                  data-modal-target="A-1300-03-01-modal-minutes-compile"
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-1300-03-02-modal-method-statmt")
                  }
                  data-modal-target="A-1300-03-02-modal-method-statmt"
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-1300-03-03-modal-risk-assess")
                  }
                  data-modal-target="A-1300-03-03-modal-risk-assess"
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
        </div>
      </div>
      {isSettingsInitialized ? (
        <>
          <AccordionProvider>
            <AccordionComponent settingsManager={settingsManager} />
          </AccordionProvider>
        </>
      ) : (
        <p>Loading Accordion...</p>
      )}
      <button
        id="logout-button"
        onClick={handleLogout}
        className="A-1300-logout-button"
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
      <div id="chatbot-container">
        {currentState === "workspace" && <FlowiseChatbot130001 />}
        {currentState === "upsert" && <FlowiseChatbot130002 />}
      </div>
      <div id="A-1300-modal-container" className="modal-container-root"></div>
    </div>
  );
};

export const GovernancePage = GovernancePageComponent;
```

### Modal System

If the Governance page requires modals, it should integrate with the common modal system (`modal-context`, `BaseModal`) or implement its own modals following similar patterns as the Safety (2700) or Inspection (2075) pages.

## State Management

- Primarily uses React's local state (`useState`) for UI control (e.g., `currentState`, `isMenuVisible`).
- Integrates with `settingsManager` for UI display settings fetched during initialization.
- May use React Context if complex state needs to be shared across multiple governance-specific components (e.g., for modal data).

## Authentication

- Relies on the application's global authentication mechanism (likely Supabase via `auth.js` and potentially checked within the `useEffect` hook).

## Development

Run the development server using the standard command:

```bash
./build_and_serve.sh
```

Access the page typically via `http://localhost:3000/1300-governance.html`. (Note: Port might differ based on available ports and `webpack.config.js`)

## Migration Notes

The Governance page (1300) has been created based on the Webpack/React structure, following the patterns established by pages like Construction (0300), Safety (2700) and Inspection (2075). Key aspects include:

1. React component-based structure (`1300-governance-page.js`).
2. Background image implemented using inline style on the main component div with direct image import.
3. Webpack entry point (`1300-index.js`) managing imports and rendering.
4. Integration with the common accordion module (`AccordionComponent`).
5. Use of `settingsManager` for UI settings initialization.
6. Standard layout with fixed navigation, action buttons, and toggles.
7. Relies on common CSS for base styles, background, and modals.
8. State buttons are named "Agents", "Upsert", "Workspace".
9. Modal trigger buttons are titled "To be customised".
10. Development server configured to serve HTML files directly from `dist2` and `historyApiFallback` is disabled.

## Form Management Integration

### Form Management Page (Implemented 2025-09-XX)

The Governance section now includes a comprehensive **Form Management Page** that provides advanced form management capabilities for the organization.

#### Features Implemented

**🎮 Form Library Tab**
- Browse and manage all organizational forms
- Quick access dashboard with form statistics
- Integrated form creation and editing capabilities

**🔧 Template Builder Tab**
- Design reusable form templates
- Drag-and-drop template creation interface
- Department-specific workflow templates

**📊 Analytics Tab**
- Form performance tracking and metrics
- Submission rate monitoring
- Usage analytics and insights

#### File Structure
```
client/src/pages/01300-governance/
├── 01300-form-management-page.js           # Main form management page
├── components/
│   └── 01300-form-creation-page.js          # Core form creation component
├── css/
│   └── form-management-styles.css          # Form-specific styling
└── utils/
    └── form-validation.js                   # Form validation utilities
```

#### Routing Integration
- **User-friendly route:** `/form-management`
- **Structured route:** `/01300-form-management`
- Integrated with React Router and protected by authentication

#### Modal System Fixes

**Scope of Work Modal Cleanup**
- Fixed double declaration of `users` variable causing syntax error
- Updated props handling to use `projects` and `users` from parent components
- Resolved "Identifier 'users' has already been declared" compilation error
- Modal now properly receives data via props instead of internal state management

#### Technical Implementation
```javascript
// Form Management Page Structure
import FormManagementPage from './01300-form-management-page.js';

// Integration with accordion system
const FormManagementPage = () => {
  return (
    <div className="form-management-container">
      <TabbedInterface tabs={['forms', 'templates', 'analytics']} />
      <FormCreationPage />
      <AccordionProvider>
        <AccordionComponent settingsManager={settingsManager} />
      </AccordionProvider>
    </div>
  );
};
```

## Future Improvements

1. ✅ **COMPLETED:** Form Management Page with Library, Templates, and Analytics
2. ✅ **COMPLETED:** Modal system integration and error fixes
3. Integrate specific governance-related modals (e.g., policy creation, compliance checks).
4. Add data fetching for governance documents/policies.
5. Implement state management for governance data if needed.
6. Refine UI/UX based on specific governance workflows.
7. Add relevant unit/integration tests.
```

### Modal System

If the Governance page requires modals, it should integrate with the common modal system (`modal-context`, `BaseModal`) or implement its own modals following similar patterns as the Safety (2700) or Inspection (2075) pages.

## State Management

- Primarily uses React's local state (`useState`) for UI control (e.g., `currentState`, `isMenuVisible`).
- Integrates with `settingsManager` for UI display settings fetched during initialization.
- May use React Context if complex state needs to be shared across multiple governance-specific components (e.g., for modal data).

## Authentication

- Relies on the application's global authentication mechanism (likely Supabase via `auth.js` and potentially checked within the `useEffect` hook).

## Development

Run the development server using the standard command:

```bash
cd client
npm run dev
```

Access the page typically via `http://localhost:8093/pages/1300-governance/1300-governance.html`. (Note: Port might differ based on `webpack.config.js`)

## Migration Notes

The Governance page (1300) has been created based on the Webpack/React structure, following the patterns established by pages like Construction (0300), Safety (2700) and Inspection (2075). Key aspects include:

1. React component-based structure (`1300-governance-page.js`, `1300-background.js`).
2. Webpack entry point (`1300-index.js`) managing imports and rendering.
3. Integration with the common accordion module (`AccordionComponent`).
4. Use of `settingsManager` for UI settings initialization.
5. Standard layout with fixed navigation, action buttons, and toggles.
6. Relies on common CSS for base styles, background, and modals.
7. State buttons are named "Agents", "Upsert", "Workspace".
8. Modal trigger buttons are titled "To be customised".

## Future Improvements

1. Integrate specific governance-related modals (e.g., policy creation, compliance checks).
2. Add data fetching for governance documents/policies.
3. Implement state management for governance data if needed.
4. Refine UI/UX based on specific governance workflows.
5. Add relevant unit/integration tests.
