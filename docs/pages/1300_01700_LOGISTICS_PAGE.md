# Logistics Page Documentation

## Overview

The Logistics page provides functionality related to logistics management, tracking, and resource allocation. It is now a React component fully integrated into the Single-Page Application (SPA) architecture, utilizing the main webpack bundle and client-side routing.

## File Structure

```
client/src/pages/01700-logistics/
├── components/               # React components
│   └── 01700-logistics-page.js  # Main page component
└── css/                     # Page-specific CSS
    └── 01700-pages-style.css # Page-specific styles
```

## UI Layout

### Background Image

The page utilizes the common background image system defined in base CSS (`client/src/common/css/base/0200-all-base.css`) and implemented via the `Background.js` component.

```javascript
// client/src/pages/1700-logistics/components/1700-background.js
import React from 'react';

const Background = () => {
  return (
    <div className="bg-container">
      <img id="bg-image" src="/assets/mining/1700.png" alt="Logistics Background" />
    </div>
  );
};

export default Background;
```

### Core Layout Elements

The page follows the standard layout pattern with fixed-position elements:

1. **Navigation Container (`.A-1700-navigation-container`):** Bottom center, contains State Buttons (e.g., `Agents`, `Upsert`, `Workspace`) and the Title Button ("Logistics").
2. **Action Button Container (`.A-1700-button-container`):** Above navigation, centered, contains Modal Trigger Buttons specific to the active state.
3. **Accordion Toggle Button (`#toggle-accordion`):** Top right, toggles the accordion menu.
4. **Logout Button (`#logout-button`):** Bottom left.
5. **Accordion Menu (`.menu-container`):** Top right, contains the accordion content.

*(CSS classes like `.A-1700-...` follow the pattern established in other pages, using the page number prefix)*

### Modal Positioning

Uses the standard modal overlay and container styles defined in common CSS.

```css
/* Common modal styles apply */
.modal-container { /* Centered */ }
.modal-overlay { /* Full screen overlay */ }
```

## Webpack Configuration

The logistics page is included in the main webpack configuration (`client/config/webpack.config.js`):

```javascript
// client/config/webpack.config.js (Excerpt)
entry: {
  // ... other entries
  logistics: './client/src/pages/1700-logistics/1700-index.js',
  // ...
},
plugins: [
  // ... other plugins
  new HtmlWebpackPlugin({
    template: './client/public/pages/1700-logistics/1700-logistics.html', // Path to the HTML template
    filename: 'pages/1700-logistics/1700-logistics.html', // Output path
    chunks: ['logistics'], // Link the 'logistics' bundle
  }),
  // ...
],
```

## Components

### Logistics Page Component

The main page component (`client/src/pages/1700-logistics/components/1700-logistics-page.js`) manages layout, state, and integrates common components like the accordion.

```javascript
// client/src/pages/1700-logistics/components/1700-logistics-page.js (Simplified Structure)
import React, { useState, useEffect } from 'react';
import Background from './1700-background';
import { AccordionProvider } from '@modules/accordion/context/0200-accordion-context';
import { AccordionComponent } from '@modules/accordion/0200-accordion-component';
import settingsManager from '@common/js/ui/0200-ui-display-settings';
// ... import modal components if applicable

const LogisticsPage = () => {
  const [currentState, setCurrentState] = useState('Agents'); // Example initial state (matching buttons)
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [isMenuVisible, setIsMenuVisible] = useState(false);

  useEffect(() => {
    const init = async () => {
      console.log("1700 LogisticsPage: Initializing...");
      try {
        await settingsManager.initialize();
        setIsSettingsInitialized(true);
        console.log("1700 LogisticsPage: Settings Initialized.");
        // Add auth check here if needed
      } catch (error) {
        console.error("1700 LogisticsPage: Error initializing settings:", error);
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
    <>
      <Background />
      <div className="content-wrapper">
        <div className="main-content">
          {/* Action Buttons Container (conditionally render buttons based on currentState) */}
          <div className="A-1700-button-container">
             {/* Buttons are rendered directly in the component based on state */}
          </div>

          {/* Navigation Container */}
          <div className="A-1700-navigation-container">
            <div className="A-1700-nav-row">
              <button onClick={() => handleStateChange('Agents')} className={currentState === 'Agents' ? 'active' : ''}>Agents</button>
              <button onClick={() => handleStateChange('Upsert')} className={currentState === 'Upsert' ? 'active' : ''}>Upsert</button>
              <button onClick={() => handleStateChange('Workspace')} className={currentState === 'Workspace' ? 'active' : ''}>Workspace</button>
            </div>
            <button className="nav-button primary">Logistics</button>
          </div>

          {/* Accordion Toggle */}
          <button id="toggle-accordion" onClick={handleToggleAccordion} className="A-1700-accordion-toggle">☰</button>

          {/* Logout Button */}
          <button id="logout-button" className="A-1700-logout-button">Logout</button>

          {/* Accordion Menu */}
          {isSettingsInitialized && (
            <div className={`menu-container ${isMenuVisible ? 'visible' : ''}`}>
              <AccordionProvider>
                <AccordionComponent settingsManager={settingsManager} />
              </AccordionProvider>
            </div>
          )}

          {/* Modal Container */}
          <div id="modal-container"></div>
        </div>
      </div>
    </>
  );
};

export default LogisticsPage;
```

### Modal System

If the Logistics page requires modals, it should integrate with the common modal system (`modal-context`, `BaseModal`) or implement its own modals following similar patterns as the Safety (2700) or Inspection (2075) pages. The current implementation uses placeholder buttons with the title "To be customised".

## State Management

- Primarily uses React's local state (`useState`) for UI control (e.g., `currentState`, `isMenuVisible`).
- Integrates with `settingsManager` for UI display settings fetched during initialization.
- May use React Context if complex state needs to be shared across multiple logistics-specific components (e.g., for modal data).

## Authentication

- Relies on the application's global authentication mechanism (likely Supabase via `auth.js` and potentially checked within the `useEffect` hook).

## Development

Run the development server using the standard command:

```bash
cd client
npm run dev
```

Access the page typically via `http://localhost:8093/pages/1700-logistics/1700-logistics.html`.

## Build

Build for production using the standard command:

```bash
cd client
npm run build
```

## Migration Notes

The Logistics page (1700) has been created based on the Webpack/React structure, following the patterns established by pages like Safety (2700) and Inspection (2075). Key aspects include:

1. React component-based structure (`1700-logistics-page.js`, `1700-background.js`).
2. Webpack entry point (`1700-index.js`) managing imports and rendering.
3. Integration with the common accordion module (`AccordionComponent`).
4. Use of `settingsManager` for UI settings initialization.
5. Standard layout with fixed navigation, action buttons, and toggles. State buttons are named 'Agents', 'Upsert', 'Workspace'. Modal buttons are titled 'To be customised'.
6. Relies on common CSS for base styles, background, and modals.

## Future Improvements

1. Integrate specific logistics-related modals.
2. Add data fetching for logistics data (shipments, inventory, etc.).
3. Implement state management for logistics data if needed.
4. Refine UI/UX based on specific logistics workflows.
5. Add relevant unit/integration tests.
