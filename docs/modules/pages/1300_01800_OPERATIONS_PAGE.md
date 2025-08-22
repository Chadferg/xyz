# Operations Page Documentation

## Overview

The Operations page provides functionality related to operational management, monitoring, and control. It is now a React component fully integrated into the Single-Page Application (SPA) architecture, utilizing the main webpack bundle and client-side routing.

## File Structure

```
client/src/pages/01800-operations/
├── components/               # React components
│   └── 01800-operations-page.js    # Main page component
└── css/                     # Page-specific CSS
    └── 01800-pages-style.css # Example page-specific styles
```

## UI Layout

### Background Image

The page utilizes the common background image system defined in base CSS (`client/src/common/css/base/0200-all-base.css`) and implemented via the `Background.js` component. The specific image is `1800.png`.

```javascript
// client/src/pages/1800-operations/components/1800-background.js
import React from 'react';
import backgroundImageUrl from '../../../../public/assets/mining/1800.png';

const Background1800 = () => {
  return (
    <div className="bg-container">
      <img id="bg-image" src={backgroundImageUrl} alt="Operations Background" />
    </div>
  );
};

export default Background1800;
```

### Core Layout Elements

The page follows the standard layout pattern with fixed-position elements:

1. **Navigation Container (`.A-1800-navigation-container`):** Bottom center, contains State Buttons (`Agents`, `Upsert`, `Workspace`) and the Title Button ("Operations").
2. **Action Button Container (`.A-1800-button-container`):** Above navigation, centered, contains Modal Trigger Buttons specific to the active state. All buttons currently have the title "To be customised".
3. **Accordion Toggle Button (`#toggle-accordion`):** Top right, toggles the accordion menu.
4. **Logout Button (`.A-1800-logout-button`):** Bottom left.
5. **Accordion Menu (`.menu-container`):** Top right, contains the accordion content.

*(CSS classes like `.A-1800-...` follow the pattern established in other pages, using the page number prefix)*

### Modal Positioning

Uses the standard modal overlay and container styles defined in common CSS.

```css
/* Common modal styles apply */
.modal-container { /* Centered */ }
.modal-overlay { /* Full screen overlay */ }
```

## Webpack Configuration

The Operations page needs to be included in the main webpack configuration (`client/config/webpack.config.js`):

```javascript
// client/config/webpack.config.js (Excerpt - Add this entry)
entry: {
  // ... other entries
  operations: './src/pages/1800-operations/1800-index.js', // Added entry
  // ...
},
plugins: [
  // ... other plugins
  new HtmlWebpackPlugin({
    template: './public/pages/1800-operations/1800-operations.html', // Path to the HTML template
    filename: 'pages/1800-operations/1800-operations.html', // Output path
    chunks: ['operations'], // Link the 'operations' bundle
  }),
  // ...
],
```

## Components

### Operations Page Component

The main page component (`client/src/pages/1800-operations/components/1800-operations-page.js`) manages layout, state, and integrates common components like the accordion.

```javascript
// client/src/pages/1800-operations/components/1800-operations-page.js (Simplified Structure)
import React, { useState, useEffect } from 'react';
import Background1800 from './1800-background';
import { AccordionProvider } from '@modules/accordion/context/0200-accordion-context';
import { AccordionComponent } from '@modules/accordion/0200-accordion-component';
import settingsManager from '@common/js/ui/0200-ui-display-settings';
// ... import modal components if applicable

const OperationsPageComponent = () => {
  const [currentState, setCurrentState] = useState(null); // Example initial state (null)
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [isMenuVisible, setIsMenuVisible] = useState(false); // Assuming accordion toggle state

  useEffect(() => {
    const init = async () => {
      console.log("1800 OperationsPage: Initializing...");
      try {
        await settingsManager.initialize();
        setIsSettingsInitialized(true);
        console.log("1800 OperationsPage: Settings Initialized.");
        // Add auth check here if needed
      } catch (error) {
        console.error("1800 OperationsPage: Error initializing settings:", error);
      }
    };
    init();
  }, []);

  const handleStateChange = (newState) => {
    setCurrentState(newState);
    // Logic to show/hide action buttons based on state
  };

  const handleToggleAccordion = () => {
    setIsMenuVisible(!isMenuVisible); // Example toggle logic
  };

  // ... other handlers (logout, modal triggers)

  return (
    <>
      <Background1800 />
      <div className="content-wrapper">
        <div className="main-content">
          {/* Action Buttons Container (conditionally render buttons based on currentState) */}
          <div className="A-1800-button-container">
             {currentState === "upsert" && (
              <>
                <button className="A-1800-modal-trigger-button">To be customised</button>
                <button className="A-1800-modal-trigger-button">To be customised</button>
              </>
            )}
            {currentState === "agents" && (
              <>
                <button className="A-1800-modal-trigger-button">To be customised</button>
                <button className="A-1800-modal-trigger-button">To be customised</button>
                <button className="A-1800-modal-trigger-button">To be customised</button>
              </>
            )}
            {currentState === "workspace" && (
              <button className="A-1800-modal-trigger-button">To be customised</button>
            )}
          </div>

          {/* Navigation Container */}
          <div className="A-1800-navigation-container">
            <div className="A-1800-nav-row">
              <button onClick={() => handleStateChange('agents')} className={`state-button ${currentState === 'agents' ? 'active' : ''}`}>Agents</button>
              <button onClick={() => handleStateChange('upsert')} className={`state-button ${currentState === 'upsert' ? 'active' : ''}`}>Upsert</button>
              <button onClick={() => handleStateChange('workspace')} className={`state-button ${currentState === 'workspace' ? 'active' : ''}`}>Workspace</button>
            </div>
            <button className="nav-button primary">Operations</button>
          </div>

          {/* Accordion Toggle */}
          <button id="toggle-accordion" onClick={handleToggleAccordion} className="A-1800-accordion-toggle">☰</button> {/* Assuming class exists */}

          {/* Logout Button */}
          <button id="logout-button" className="A-1800-logout-button">Logout</button> {/* Assuming class exists */}

          {/* Accordion Menu */}
          {isSettingsInitialized && (
            <div className={`menu-container ${isMenuVisible ? 'visible' : ''}`}>
              <AccordionProvider>
                <AccordionComponent settingsManager={settingsManager} />
              </AccordionProvider>
            </div>
          )}

          {/* Modal Container */}
          <div id="A-1800-modal-container" className="modal-container-root"></div>
        </div>
      </div>
    </>
  );
};

export const OperationsPage = OperationsPageComponent;
```

### Modal System

If the Operations page requires modals, it should integrate with the common modal system (`modal-context`, `BaseModal`) or implement its own modals following similar patterns as the Safety (2700) or Inspection (2075) pages. Currently, all modal trigger buttons are placeholders.

## State Management

- Primarily uses React's local state (`useState`) for UI control (e.g., `currentState`, `isMenuVisible`).
- Integrates with `settingsManager` for UI display settings fetched during initialization.
- May use React Context if complex state needs to be shared across multiple operations-specific components (e.g., for modal data).

## Authentication

- Relies on the application's global authentication mechanism (likely Supabase via `auth.js` and potentially checked within the `useEffect` hook).

## Development

Run the development server using the standard command:

```bash
cd client
npm run dev
```

Access the page typically via `http://localhost:3000/pages/1800-operations/1800-operations.html`.

## Build

Build for production using the standard command:

```bash
cd client
npm run build
```

## Migration Notes

The Operations page (1800) has been created based on the Webpack/React structure of the Construction page (0300), following patterns established by pages like Safety (2700) and Inspection (2075). Key aspects include:

1. React component-based structure (`1800-operations-page.js`, `1800-background.js`).
2. Webpack entry point (`1800-index.js`) managing imports and rendering.
3. Integration with the common accordion module (`AccordionComponent`).
4. Use of `settingsManager` for UI settings initialization.
5. Standard layout with fixed navigation, action buttons, and toggles. State buttons are named: Agents, Upsert, Workspace. Modal buttons are placeholders.
6. Relies on common CSS for base styles, background, and modals, with page-specific styles in `1800-pages-style.css`.

## Future Improvements

1. Integrate specific operations-related modals.
2. Add data fetching for operational data/tasks.
3. Implement state management for operational data if needed.
4. Refine UI/UX based on specific operational workflows.
5. Add relevant unit/integration tests.
