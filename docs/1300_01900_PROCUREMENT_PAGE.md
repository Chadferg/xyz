# Procurement Page Documentation

## Overview

The Procurement page provides functionality related to procurement processes, vendor management, and purchasing workflows. It is now a React component fully integrated into the Single-Page Application (SPA) architecture, utilizing the main webpack bundle and client-side routing.

## File Structure

```
client/src/pages/01900-procurement/
├── components/               # React components
│   └── 01900-procurement-page.js # Main page component
└── css/                     # Page-specific CSS
    └── 01900-pages-style.css # Page-specific styles (located in common/css/pages)
```

## UI Layout

### Background Image

The page utilizes the common background image system defined in base CSS (`client/src/common/css/base/0200-all-base.css`) and implemented via the `1900-background.js` component.

```javascript
// client/src/pages/1900-procurement/components/1900-background.js
import React from 'react';
// Assuming the image exists at this path based on convention
import backgroundImageUrl from '../../../../public/assets/mining/1900.png';

const Background1900 = () => {
  return (
    <div className="bg-container">
      <img id="bg-image" src={backgroundImageUrl} alt="Background" />
    </div>
  );
};

export default Background1900;
```

### Core Layout Elements

The page follows the standard layout pattern with fixed-position elements:

1. **Navigation Container (`.A-1900-navigation-container`):** Bottom center, contains State Buttons (`Agents`, `Upsert`, `Workspace`) and the Title Button ("Procurement").
2. **Action Button Container (`.A-1900-button-container`):** Above navigation, centered, contains Modal Trigger Buttons specific to the active state. All modal buttons currently display "To be customised".
3. **Accordion Toggle Button (`#toggle-accordion`):** Top right, toggles the accordion menu.
4. **Logout Button (`#logout-button`):** Bottom left.
5. **Accordion Menu (`.menu-container`):** Top right, contains the accordion content.

*(CSS classes like `.A-1900-...` follow the pattern established in other pages, using the page number prefix)*

### Modal Positioning

Uses the standard modal overlay and container styles defined in common CSS.

```css
/* Common modal styles apply */
.modal-container { /* Centered */ }
.modal-overlay { /* Full screen overlay */ }
```

## Webpack Configuration

The Procurement page is included in the main webpack configuration (`client/config/webpack.config.js`):

```javascript
// client/config/webpack.config.js (Excerpt)
entry: {
  // ... other entries
  procurement: './client/src/pages/1900-procurement/1900-index.js',
  // ...
},
plugins: [
  // ... other plugins
  new HtmlWebpackPlugin({
    template: './client/public/pages/1900-procurement/1900-procurement.html', // Path to the HTML template
    filename: 'pages/1900-procurement/1900-procurement.html', // Output path
    chunks: ['procurement'], // Link the 'procurement' bundle
  }),
  // ...
],
```

## Components

### Procurement Page Component

The main page component (`client/src/pages/1900-procurement/components/1900-procurement-page.js`) manages layout, state, and integrates common components like the accordion.

```javascript
// client/src/pages/1900-procurement/components/1900-procurement-page.js (Simplified Structure)
import React, { useState, useEffect } from 'react';
import Background1900 from './1900-background';
import { AccordionProvider } from '@modules/accordion/context/0200-accordion-context';
import { AccordionComponent } from '@modules/accordion/0200-accordion-component';
import settingsManager from '@common/js/ui/0200-ui-display-settings';
// ... import modal components if applicable

const ProcurementPage = () => {
  const [currentState, setCurrentState] = useState(null); // Example initial state
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [isMenuVisible, setIsMenuVisible] = useState(false);

  useEffect(() => {
    const init = async () => {
      console.log("1900 ProcurementPage: Initializing...");
      try {
        await settingsManager.initialize();
        setIsSettingsInitialized(true);
        console.log("1900 ProcurementPage: Settings Initialized.");
        // Add auth check here if needed
      } catch (error) {
        console.error("1900 ProcurementPage: Error initializing settings:", error);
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
      <Background1900 />
      <div className="content-wrapper">
        <div className="main-content">
          {/* Action Buttons Container (conditionally render buttons based on currentState) */}
          <div className="A-1900-button-container">
             {currentState === 'upsert' && (
               <>
                 <button className="A-1900-modal-trigger-button">To be customised</button>
                 <button className="A-1900-modal-trigger-button">To be customised</button>
               </>
             )}
             {currentState === 'agents' && (
               <>
                 <button className="A-1900-modal-trigger-button">To be customised</button>
                 <button className="A-1900-modal-trigger-button">To be customised</button>
                 <button className="A-1900-modal-trigger-button">To be customised</button>
               </>
             )}
             {currentState === 'workspace' && (
               <button className="A-1900-modal-trigger-button">To be customised</button>
             )}
          </div>

          {/* Navigation Container */}
          <div className="A-1900-navigation-container">
            <div className="A-1900-nav-row">
              <button onClick={() => handleStateChange('agents')} className={`state-button ${currentState === 'agents' ? 'active' : ''}`}>Agents</button>
              <button onClick={() => handleStateChange('upsert')} className={`state-button ${currentState === 'upsert' ? 'active' : ''}`}>Upsert</button>
              <button onClick={() => handleStateChange('workspace')} className={`state-button ${currentState === 'workspace' ? 'active' : ''}`}>Workspace</button>
            </div>
            <button className="nav-button primary">Procurement</button>
          </div>

          {/* Accordion Toggle */}
          <button id="toggle-accordion" onClick={handleToggleAccordion} className="A-1900-accordion-toggle">☰</button>

          {/* Logout Button */}
          <button id="logout-button" className="A-1900-logout-button">Logout</button>

          {/* Accordion Menu */}
          {isSettingsInitialized && (
            <div className={`menu-container ${isMenuVisible ? 'visible' : ''}`}>
              <AccordionProvider>
                <AccordionComponent settingsManager={settingsManager} />
              </AccordionProvider>
            </div>
          )}

          {/* Modal Container */}
          <div id="A-1900-modal-container"></div>
        </div>
      </div>
    </>
  );
};

export default ProcurementPage; // Assuming default export if that's the pattern
```

### Modal System

If the Procurement page requires modals, it should integrate with the common modal system (`modal-context`, `BaseModal`) or implement its own modals following similar patterns as the Safety (2700) or Inspection (2075) pages. Currently, all modal trigger buttons are placeholders.

## State Management

- Primarily uses React's local state (`useState`) for UI control (e.g., `currentState`, `isMenuVisible`).
- Integrates with `settingsManager` for UI display settings fetched during initialization.
- May use React Context if complex state needs to be shared across multiple procurement-specific components (e.g., for modal data).

## Authentication

- Relies on the application's global authentication mechanism (likely Supabase via `auth.js` and potentially checked within the `useEffect` hook).

## Development

Run the development server using the standard command:

```bash
cd client
npm run dev
```

Access the page typically via `http://localhost:8093/pages/1900-procurement/1900-procurement.html`. (Note: Port might differ based on `webpack.config.js`)

## Build

Build for production using the standard command:

```bash
cd client
npm run build
```

## Migration Notes

The Procurement page (1900) has been created based on the Webpack/React structure, following the patterns established by pages like Construction (0300), Safety (2700) and Inspection (2075). Key aspects include:

1. React component-based structure (`1900-procurement-page.js`, `1900-background.js`).
2. Webpack entry point (`1900-index.js`) managing imports and rendering.
3. Integration with the common accordion module (`AccordionComponent`).
4. Use of `settingsManager` for UI settings initialization.
5. Standard layout with fixed navigation, action buttons, and toggles. State buttons are named "Agents", "Upsert", "Workspace". Modal buttons are placeholders.
6. Relies on common CSS for base styles, background, and modals, with page-specific styles in `1900-pages-style.css`.

## Future Improvements

1. Integrate specific procurement-related modals (e.g., vendor details, purchase order creation).
2. Add data fetching for procurement data.
3. Implement state management for procurement data if needed.
4. Refine UI/UX based on specific procurement workflows.
5. Add relevant unit/integration tests.

## Voice Call Integration

The Procurement page includes voice call functionality through the Supplier Directory component. This feature allows users to make voice calls to suppliers directly from the application using Twilio integration.

### Features:
- Voice call initiation from supplier directory
- Call purpose selection and notes
- Document attachment for call context
- Call recording and tracking
- Integration with supplier management system

### Configuration:
To enable voice call functionality, the following environment variables must be set:
- `TWILIO_ACCOUNT_SID` - Your Twilio Account SID
- `TWILIO_AUTH_TOKEN` - Your Twilio Auth Token  
- `TWILIO_PHONE_NUMBER` - Your Twilio phone number

### Database Integration:
Voice calls are tracked in the `procurement_voice_calls` table with the following features:
- Call status tracking (pending, initiated, completed, failed, cancelled)
- Call duration recording
- Document reference tracking
- Twilio Call SID integration
- User and supplier association

### Components:
- `VoiceCallModal` - Main voice call interface
- `voiceCallService` - Twilio integration service
- Supplier directory integration for call initiation
