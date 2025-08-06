# Quality Assurance Page Documentation

## Overview

The Quality Assurance page provides functionality related to quality checks, compliance tracking, and reporting. It has been migrated to use webpack for module bundling and follows a modular architecture pattern similar to other migrated pages like Safety (2700).

## File Structure

```
client/src/pages/2200-quality-assurance/
├── 2200-index.js              # Main entry point
├── components/               # React components
│   ├── 2200-quality-assurance-page.jsx # Main page component
│   └── 2200-background.js        # Background component
└── css/                     # Page-specific CSS (if needed, often common CSS is used)
    └── 2200-pages-style.css # Example page-specific styles

# Note: HTML template (2200-quality-assurance.html) is in client/public/pages/2200-quality-assurance/
# Note: Webpack config entry is in client/config/webpack.config.js
```

## UI Layout

### Background Image

The page utilizes the common background image system defined in base CSS (`client/src/common/css/base/0200-all-base.css`) and implemented via the `2200-background.js` component.

```javascript
// client/src/pages/2200-quality-assurance/components/2200-background.js
import React from 'react';
import backgroundImageUrl from '../../../../public/assets/mining/2200.png'; // Updated path

const Background2200 = () => {
  return (
    <div className="bg-container">
      <img id="bg-image" src={backgroundImageUrl} alt="Background" />
    </div>
  );
};

export default Background2200;
```

### Core Layout Elements

The page follows the standard layout pattern with fixed-position elements:

1. **Navigation Container (`.A-2200-navigation-container`):** Bottom center, contains State Buttons (`Agents`, `Upsert`, `Workspace`) and the Title Button ("Quality Assurance").
2. **Action Button Container (`.A-2200-button-container`):** Above navigation, centered, contains Modal Trigger Buttons specific to the active state. All modal buttons have the title "To be customised".
3. **Accordion Toggle Button (`#toggle-accordion`):** Top right, toggles the accordion menu.
4. **Logout Button (`#logout-button`):** Bottom left.
5. **Accordion Menu (`.menu-container`):** Top right, contains the accordion content.

*(CSS classes like `.A-2200-...` follow the pattern established in other pages, using the page number prefix)*

### Modal Positioning

Uses the standard modal overlay and container styles defined in common CSS.

```css
/* Common modal styles apply */
.modal-container { /* Centered */ }
.modal-overlay { /* Full screen overlay */ }
```

## Webpack Configuration

The Quality Assurance page is included in the main webpack configuration (`client/config/webpack.config.js`):

```javascript
// client/config/webpack.config.js (Excerpt)
entry: {
  // ... other entries
  "quality-assurance": './client/src/pages/2200-quality-assurance/2200-index.js',
  // ...
},
plugins: [
  // ... other plugins
  new HtmlWebpackPlugin({
    template: './client/public/pages/2200-quality-assurance/2200-quality-assurance.html', // Path to the HTML template
    filename: 'pages/2200-quality-assurance/2200-quality-assurance.html', // Output path
    chunks: ['quality-assurance'], // Link the 'quality-assurance' bundle
  }),
  // ...
],
```

## Components

### Quality Assurance Page Component

The main page component (`client/src/pages/2200-quality-assurance/components/2200-quality-assurance-page.jsx`) manages layout, state, and integrates common components like the accordion.

```javascript
// client/src/pages/2200-quality-assurance/components/2200-quality-assurance-page.jsx (Simplified Structure)
import React, { useState, useEffect } from 'react';
import Background2200 from './2200-background';
import { AccordionProvider } from '@modules/accordion/context/0200-accordion-context';
import { AccordionComponent } from '@modules/accordion/0200-accordion-component';
import settingsManager from '@common/js/ui/0200-ui-display-settings';
// ... import modal components if applicable

const QualityAssurancePage = () => {
  const [currentState, setCurrentState] = useState(null); // Example initial state (null)
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [isMenuVisible, setIsMenuVisible] = useState(false);

  useEffect(() => {
    const init = async () => {
      console.log("2200 QualityAssurancePage: Initializing...");
      try {
        await settingsManager.initialize();
        setIsSettingsInitialized(true);
        console.log("2200 QualityAssurancePage: Settings Initialized.");
        // Add auth check here if needed
      } catch (error) {
        console.error("2200 QualityAssurancePage: Error initializing settings:", error);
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
      <Background2200 />
      <div className="content-wrapper">
        <div className="main-content">
          {/* Action Buttons Container (conditionally render buttons based on currentState) */}
          <div className="A-2200-button-container">
             {currentState === 'upsert' && (
               <>
                 <button className="A-2200-modal-trigger-button">To be customised</button>
                 <button className="A-2200-modal-trigger-button">To be customised</button>
               </>
             )}
             {currentState === 'agents' && (
               <>
                 <button className="A-2200-modal-trigger-button">To be customised</button>
                 <button className="A-2200-modal-trigger-button">To be customised</button>
                 <button className="A-2200-modal-trigger-button">To be customised</button>
               </>
             )}
             {currentState === 'workspace' && (
               <button className="A-2200-modal-trigger-button">To be customised</button>
             )}
          </div>

          {/* Navigation Container */}
          <div className="A-2200-navigation-container">
            <div className="A-2200-nav-row">
              <button onClick={() => handleStateChange('agents')} className={`state-button ${currentState === 'agents' ? 'active' : ''}`}>Agents</button>
              <button onClick={() => handleStateChange('upsert')} className={`state-button ${currentState === 'upsert' ? 'active' : ''}`}>Upsert</button>
              <button onClick={() => handleStateChange('workspace')} className={`state-button ${currentState === 'workspace' ? 'active' : ''}`}>Workspace</button>
            </div>
            <button className="nav-button primary">Quality Assurance</button>
          </div>

          {/* Accordion Toggle */}
          <button id="toggle-accordion" onClick={handleToggleAccordion} className="A-2200-accordion-toggle">☰</button>

          {/* Logout Button */}
          <button id="logout-button" className="A-2200-logout-button">Logout</button>

          {/* Accordion Menu */}
          {isSettingsInitialized && (
            <div className={`menu-container ${isMenuVisible ? 'visible' : ''}`}>
              <AccordionProvider>
                <AccordionComponent settingsManager={settingsManager} />
              </AccordionProvider>
            </div>
          )}

          {/* Modal Container */}
          <div id="A-2200-modal-container"></div>
        </div>
      </div>
    </>
  );
};

export default QualityAssurancePage;
```

### Modal System

If the Quality Assurance page requires modals, it should integrate with the common modal system (`modal-context`, `BaseModal`) or implement its own modals following similar patterns as the Safety (2700) or Inspection (2075) pages.

## State Management

- Primarily uses React's local state (`useState`) for UI control (e.g., `currentState`, `isMenuVisible`).
- Integrates with `settingsManager` for UI display settings fetched during initialization.
- May use React Context if complex state needs to be shared across multiple quality-assurance-specific components (e.g., for modal data).

## Authentication

- Relies on the application's global authentication mechanism (likely Supabase via `auth.js` and potentially checked within the `useEffect` hook).

## Development

Run the development server using the standard command:

```bash
cd client
npm run dev
```

Access the page typically via `http://localhost:8093/pages/2200-quality-assurance/2200-quality-assurance.html`.

### Troubleshooting Notes

During development, a persistent issue was encountered where the state buttons and page title (`.A-2200-navigation-container` and `.A-2200-nav-row`) were incorrectly positioned at the top-left of the page, despite CSS rules (`position: fixed`, `bottom`, `left`, `transform`) intended to place them at the bottom-center.

**Troubleshooting Steps Taken:**
- Initial CSS investigation: Removed problematic `z-index`, `background-color`, `border`, and `position: fixed` from `.quality-assurance-page` and removed inline styles.
- Webpack Build Error Resolution: Corrected import paths for `getThemedImagePath` in `2200-quality-assurance-page.js` and `1300-governance-page.js`, resolving "Module not found" errors.
- CSS Consistency: Overwrote `client/src/common/css/pages/2200-quality-assurance/2200-pages-style.css` with the exact, adapted content from the working `1300-governance/1300-pages-style.css`.
- HTML Structure Consistency: Modified `client/src/pages/2200-quality-assurance/components/2200-quality-assurance-page.js` to mirror the HTML (JSX) structure of `1300-governance-page.js`, including the re-introduction of `content-wrapper` and `main-content` divs, and re-adding `zIndex: -1` to the main page div.
- JavaScript Update Confirmation: A visible change to the page title ("Quality Assurance (Fixed)") confirmed that the JavaScript bundle was correctly updating and being served.
- Browser Cache Clearing: User was instructed to perform full browser cache clears and restarts.
- Governance Page Verification: The `1300-governance.html` page was confirmed to display correctly with its state buttons and title at the bottom.

**Current Status:**
Despite all applied fixes and consistency with a known working page, the positioning issue persists in the user's environment, while rendering correctly in the development environment. This suggests an environmental rendering discrepancy (e.g., browser-specific bug, conflicting browser extension, or deeper system-level caching/rendering anomaly) that requires direct, interactive debugging within the user's browser developer tools (specifically the "Styles" tab to inspect live computed styles and identify overrides) or a screen recording of the issue on their machine.

## Build

Build for production using the standard command:

```bash
cd client
npm run build
```

## Migration Notes

The Quality Assurance page (2200) has been created using the Webpack/React structure, following the patterns established by pages like Construction (0300), Safety (2700) and Inspection (2075). Key aspects include:

1. React component-based structure (`2200-quality-assurance-page.jsx`, `2200-background.js`).
2. Webpack entry point (`2200-index.js`) managing imports and rendering.
3. Integration with the common accordion module (`AccordionComponent`).
4. Use of `settingsManager` for UI settings initialization.
5. Standard layout with fixed navigation, action buttons, and toggles.
6. Relies on common CSS for base styles, background, and modals.

## Future Improvements

1. Integrate specific quality assurance-related modals (e.g., checklist creation, non-conformance reporting).
2. Add data fetching for quality standards/reports.
3. Implement state management for QA data if needed.
4. Refine UI/UX based on specific quality assurance workflows.
5. Add relevant unit/integration tests.
