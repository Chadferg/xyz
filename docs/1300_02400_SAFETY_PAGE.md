24th.

# Safety Page Documentation (2400)

## Overview

The Safety page provides functionality related to site safety management, incident reporting, and compliance tracking. It is now a React component fully integrated into the Single-Page Application (SPA) architecture, utilizing the main webpack bundle and client-side routing.

## File Structure

```
client/src/pages/02400-safety/
├── components/               # React components
│   └── 02400-safety-page.js  # Main page component
└── css/                     # Page-specific CSS
    └── 02400-pages-style.css # Example page-specific styles
```

## UI Layout

### Background Image

The page utilizes the common background image system defined in base CSS (`client/src/common/css/base/0200-all-base.css`) and implemented via the `2400-background.js` component.

```javascript
// client/src/pages/2400-safety/components/2400-background.js
import React from 'react';
// Assuming the image exists at this path based on convention
import backgroundImageUrl from '../../../../public/assets/mining/2400.png';

const Background2400 = () => {
  return (
    <div className="bg-container">
      <img id="bg-image" src={backgroundImageUrl} alt="Background" />
    </div>
  );
};

export default Background2400;
```

### Core Layout Elements

The page follows the standard layout pattern with fixed-position elements:

1. **Navigation Container (`.A-2400-navigation-container`):** Bottom center, contains State Buttons (`Agents`, `Upsert`, `Workspace`) and the Title Button ("Safety").
2. **Action Button Container (`.A-2400-button-container`):** Above navigation, centered, contains Modal Trigger Buttons specific to the active state. All buttons have the title "To be customised".
3. **Accordion Toggle Button (`#toggle-accordion`):** Top right, toggles the accordion menu.
4. **Logout Button (`#logout-button`):** Bottom left.
5. **Accordion Menu (`.menu-container`):** Top right, contains the accordion content.

*(CSS classes like `.A-2400-...` follow the pattern established in other pages, using the page number prefix)*

### Modal Positioning

Uses the standard modal overlay and container styles defined in common CSS.

```css
/* Common modal styles apply */
.modal-container { /* Centered */ }
.modal-overlay { /* Full screen overlay */ }
```

## Webpack Configuration

The Safety page is included in the main webpack configuration (`client/config/webpack.config.js`):

```javascript
// client/config/webpack.config.js (Excerpt)
entry: {
  // ... other entries
  "2400-safety": './client/src/pages/2400-safety/2400-index.js',
  // ...
},
plugins: [
  // ... other plugins
  new HtmlWebpackPlugin({
    template: './client/public/pages/2400-safety/2400-safety.html', // Path to the HTML template
    filename: 'pages/2400-safety/2400-safety.html', // Output path
    chunks: ['2400-safety'], // Link the '2400-safety' bundle
  }),
  // ...
],
```

## Components

### Safety Page Component

The main page component (`client/src/pages/2400-safety/components/2400-safety-page.js`) manages layout, state, and integrates common components like the accordion.

```javascript
// client/src/pages/2400-safety/components/2400-safety-page.js (Simplified Structure)
import React, { useState, useEffect } from 'react';
import Background2400 from './2400-background';
import { AccordionProvider } from '@modules/accordion/context/0200-accordion-context';
import { AccordionComponent } from '@modules/accordion/0200-accordion-component';
import settingsManager from '@common/js/ui/0200-ui-display-settings';
// ... import modal components if applicable

const SafetyPage = () => {
  const [currentState, setCurrentState] = useState(null); // Example initial state (can be 'agents', 'upsert', or 'workspace')
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [isMenuVisible, setIsMenuVisible] = useState(false);

  useEffect(() => {
    const init = async () => {
      console.log("2400 SafetyPage: Initializing...");
      try {
        await settingsManager.initialize();
        setIsSettingsInitialized(true);
        console.log("2400 SafetyPage: Settings Initialized.");
        // Add auth check here if needed
      } catch (error) {
        console.error("2400 SafetyPage: Error initializing settings:", error);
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
  const handleModalClick = (modalTarget) => {
    console.log("TODO: Open 2400 Safety modal:", modalTarget);
    // Add logic to handle 2400 modals later
  };

  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };


  return (
    <div className="safety-page">
      <Background2400 />
      <div className="content-wrapper">
        <div className="main-content">
          {/* Action Buttons Container (conditionally render buttons based on currentState) */}
          <div className="A-2400-button-container">
             {currentState === "upsert" && (
              <>
                <button type="button" className="A-2400-modal-trigger-button" onClick={() => handleModalClick("A-2400-01-01-modal-upsert-url")} data-modal-target="A-2400-01-01-modal-upsert-url">To be customised</button>
                <button type="button" className="A-2400-modal-trigger-button" onClick={() => handleModalClick("A-2400-01-02-modal-upsert-pdf")} data-modal-target="A-2400-01-02-modal-upsert-pdf">To be customised</button>
              </>
            )}
            {currentState === "agents" && (
              <>
                <button type="button" className="A-2400-modal-trigger-button" onClick={() => handleModalClick("A-2400-03-01-modal-minutes-compile")} data-modal-target="A-2400-03-01-modal-minutes-compile">To be customised</button>
                <button type="button" className="A-2400-modal-trigger-button" onClick={() => handleModalClick("A-2400-03-02-modal-method-statmt")} data-modal-target="A-2400-03-02-modal-method-statmt">To be customised</button>
                <button type="button" className="A-2400-modal-trigger-button" onClick={() => handleModalClick("A-2400-03-03-modal-risk-assess")} data-modal-target="A-2400-03-03-modal-risk-assess">To be customised</button>
              </>
            )}
            {currentState === "workspace" && (
              <button type="button" className="A-2400-modal-trigger-button" onClick={() => handleModalClick("developmentModal")} data-modal-target="developmentModal">To be customised</button>
            )}
          </div>

          {/* Navigation Container */}
          <div className="A-2400-navigation-container">
            <div className="A-2400-nav-row">
              <button onClick={() => handleStateChange('agents')} className={`state-button ${currentState === 'agents' ? 'active' : ''}`}>Agents</button>
              <button onClick={() => handleStateChange('upsert')} className={`state-button ${currentState === 'upsert' ? 'active' : ''}`}>Upsert</button>
              <button onClick={() => handleStateChange('workspace')} className={`state-button ${currentState === 'workspace' ? 'active' : ''}`}>Workspace</button>
            </div>
            <button className="nav-button primary">Safety</button>
          </div>

          {/* Accordion Toggle */}
          <button id="toggle-accordion" onClick={handleToggleAccordion} className="A-2400-accordion-toggle">☰</button> {/* Class name might need adjustment */}

          {/* Logout Button */}
          <button id="logout-button" onClick={handleLogout} className="A-2400-logout-button">
             <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
               <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
               <polyline points="16 17 21 12 16 7" />
               <line x1="21" y1="12" x2="9" y2="12" />
             </svg>
          </button>

          {/* Accordion Menu */}
          {isSettingsInitialized && (
            <div className={`menu-container ${isMenuVisible ? 'visible' : ''}`}>
              <AccordionProvider>
                <AccordionComponent settingsManager={settingsManager} />
              </AccordionProvider>
            </div>
          )}

          {/* Modal Container */}
          <div id="A-2400-modal-container" className="modal-container-root"></div>
        </div>
      </div>
    </div>
  );
};

export const SafetyPage = SafetyPageComponent; // Ensure export matches import in index.js
```

### Modal System

If the Safety page requires modals, it should integrate with the common modal system (`modal-context`, `BaseModal`) or implement its own modals following similar patterns as other pages. The current implementation uses placeholder buttons with the title "To be customised".

## State Management

- Primarily uses React's local state (`useState`) for UI control (e.g., `currentState`, `isMenuVisible`).
- Integrates with `settingsManager` for UI display settings fetched during initialization.
- May use React Context if complex state needs to be shared across multiple safety-specific components (e.g., for modal data).

## Authentication

- Relies on the application's global authentication mechanism (likely Supabase via `auth.js` and potentially checked within the `useEffect` hook).

## Development

Run the development server using the standard command:

```bash
cd client
npm run dev
```

Access the page typically via `http://localhost:8093/pages/2400-safety/2400-safety.html`. (Note: Port might differ based on `webpack.config.js`)

## Build

Build for production using the standard command:

```bash
cd client
npm run build
```

## Migration Notes

The Safety page (2400) has been created following the Webpack/React structure established by pages like Construction (0300) and Inspection (2075). Key aspects include:

1. React component-based structure (`2400-safety-page.js`, `2400-background.js`).
2. Webpack entry point (`2400-index.js`) managing imports and rendering.
3. Integration with the common accordion module (`AccordionComponent`).
4. Use of `settingsManager` for UI settings initialization.
5. Standard layout with fixed navigation, action buttons, and toggles.
6. Relies on common CSS for base styles, background, and modals, with page-specific styles in `2400-pages-style.css`.
7. State buttons are named "Agents", "Upsert", and "Workspace".
8. Modal trigger buttons are titled "To be customised".

## Future Improvements

1. Integrate specific safety-related modals (e.g., incident reporting, risk assessment forms).
2. Add data fetching for safety records/incidents.
3. Implement state management for safety data if needed.
4. Refine UI/UX based on specific safety workflows.
5. Add relevant unit/integration tests.
