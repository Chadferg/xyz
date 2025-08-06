# Public Relations Page Documentation

## Overview

The Public Relations page provides functionality related to managing public communications, press releases, and stakeholder engagement. It has been migrated to use webpack for module bundling and follows a modular architecture pattern similar to other migrated pages like Safety (2700).

## File Structure

```
client/src/pages/2100-public-relations/
├── 2100-index.js              # Main entry point
├── components/               # React components
│   ├── 2100-public-relations-page.js  # Main page component
│   └── 2100-background.js        # Background component
└── css/                     # Page-specific CSS (if needed, often common CSS is used)
    └── 2100-pages-style.css # Example page-specific styles (located in common/css/pages)

# Note: HTML template (2100-public-relations.html) is in client/public/pages/2100-public-relations/
# Note: Webpack config entry is in client/config/webpack.config.js
```

## UI Layout

### Background Image

The page uses a background image defined via the `.page-background` CSS class.

### Core Layout Elements

The page follows the standard layout pattern with fixed-position elements:

1. **Navigation Container (`.A-02100-navigation-container`):** Bottom center, contains State Buttons (`Agents`, `Upsert`, `Workspace`) and the Title Button ("Public Relations").
2. **Action Button Container (`.A-02100-button-container`):** Above navigation, centered, contains Modal Trigger Buttons specific to the active state (all titled "To be customised").
3. **Accordion Toggle Button (`#toggle-accordion`):** Top right, toggles the accordion menu.
4. **Logout Button (`#logout-button`):** Bottom left.
5. **Accordion Menu (`.menu-container`):** Top right, contains the accordion content.

*(CSS classes like `.A-02100-...` follow the pattern established in other pages, using the page number prefix)*

### Modal Positioning

Uses the standard modal overlay and container styles defined in common CSS.

```css
/* Common modal styles apply */
.modal-container { /* Centered */ }
.modal-overlay { /* Full screen overlay */ }
```

## Webpack Configuration

The Public Relations page is now part of the main Single-Page Application (SPA) bundle and does not have its own dedicated webpack configuration, entry point, or HTML plugin. It is rendered by the main `client/src/index.js` entry point and routed via `react-router-dom` in `client/src/App.js`.

## Components

### Public Relations Page Component

The main page component (`client/src/pages/02100-public-relations/components/02100-public-relations-page.js`) manages layout, state, and integrates common components like the accordion.

```javascript
// client/src/pages/02100-public-relations/components/02100-public-relations-page.js (Simplified Structure)
import React, { useState, useEffect } from 'react';
import { AccordionProvider } from '@modules/accordion/context/00200-accordion-context';
import { AccordionComponent } from '@modules/accordion/00200-accordion-component';
import settingsManager from '@common/js/ui/00100-ui-display-settings';
// ... import modal components if applicable

const PublicRelationsPage = () => {
  const [currentState, setCurrentState] = useState(null); // Example initial state
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [isMenuVisible, setIsMenuVisible] = useState(false); // Assuming accordion toggle state

  useEffect(() => {
    const init = async () => {
      console.log("02100 PublicRelationsPage: Initializing...");
      try {
        await settingsManager.initialize();
        setIsSettingsInitialized(true);
        console.log("02100 PublicRelationsPage: Settings Initialized.");
        // Add auth check here if needed
      } catch (error) {
        console.error("02100 PublicRelationsPage: Error initializing settings:", error);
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
    <div className="page-background">
      <div className="content-wrapper">
        <div className="main-content">
          {/* Action Buttons Container (conditionally render buttons based on currentState) */}
          <div className="A-02100-button-container">
            {/* Example: {currentState === 'upsert' && <button>To be customised</button>} */}
          </div>

          {/* Navigation Container */}
          <div className="A-02100-navigation-container">
            <div className="A-02100-nav-row">
              <button onClick={() => handleStateChange('agents')} className={`state-button ${currentState === 'agents' ? 'active' : ''}`}>Agents</button>
              <button onClick={() => handleStateChange('upsert')} className={`state-button ${currentState === 'upsert' ? 'active' : ''}`}>Upsert</button>
              <button onClick={() => handleStateChange('workspace')} className={`state-button ${currentState === 'workspace' ? 'active' : ''}`}>Workspace</button>
            </div>
            <button className="nav-button primary">Public Relations</button>
          </div>

          {/* Accordion Toggle */}
          <button id="toggle-accordion" onClick={handleToggleAccordion} className="A-02100-accordion-toggle">☰</button>

          {/* Logout Button */}
          <button id="logout-button" className="A-02100-logout-button">Logout</button>

          {/* Accordion Menu */}
          {isSettingsInitialized && (
            <div className={`menu-container ${isMenuVisible ? 'visible' : ''}`}>
              <AccordionProvider>
                <AccordionComponent settingsManager={settingsManager} />
              </AccordionProvider>
            </div>
          )}

          {/* Modal Container */}
          <div id="A-02100-modal-container" className="modal-container-root"></div>
        </div>
      </div>
    </div>
  );
};

export default PublicRelationsPage; // Note: Actual export might be named export
```

### Modal System

If the Public Relations page requires modals, it should integrate with the common modal system (`modal-context`, `BaseModal`) or implement its own modals following similar patterns as the Safety (2700) or Inspection (2075) pages. Currently, placeholder buttons exist with the title "To be customised".

## State Management

- Primarily uses React's local state (`useState`) for UI control (e.g., `currentState`, `isMenuVisible`).
- Integrates with `settingsManager` for UI display settings fetched during initialization.
- May use React Context if complex state needs to be shared across multiple public relations-specific components (e.g., for modal data).

## Authentication

- Relies on the application's global authentication mechanism (likely Supabase via `auth.js` and potentially checked within the `useEffect` hook).

## Development

Run the development server using the standard command:

```bash
cd client
npm run dev
```

Access the page typically via `http://localhost:3000/pages/2100-public-relations/2100-public-relations.html`.

## Build

Build for production using the standard command:

```bash
cd client
npm run build
```

## Migration Notes

The Public Relations page (02100) has been fully migrated to the Single-Page Application (SPA) architecture. All previous migration notes are now complete.

## Future Improvements

1. Implement specific public relations-related modals (e.g., press release creation, stakeholder contact management).
2. Add data fetching for relevant PR activities or contacts.
3. Implement state management for PR data if needed.
4. Refine UI/UX based on specific public relations workflows.
5. Add relevant unit/integration tests.
