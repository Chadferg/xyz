# Contracts Pre-Award Page Documentation

## Overview

The Contracts Pre-Award page provides functionality for managing tender processes and contract awards before the contract execution phase. It is now a React component fully integrated into the Single-Page Application (SPA) architecture, utilizing the main webpack bundle and client-side routing.

## File Structure

```
client/src/pages/00425-contracts-pre-award/
├── components/               # React components
│   └── 00425-contracts-pre-award-page.js # Main page component
└── (Potential future folders: modals/, utils/, config/)
```

- **Page-specific CSS:** `client/src/common/css/pages/00425-contracts-pre-award/00425-pages-style.css`

## UI Layout

### Background Image

The page uses a background image defined via the `.page-background` CSS class.

### Core Layout Elements

The page follows the standard layout pattern with fixed-position elements:

1. **Navigation Container (`.A-00425-navigation-container`):**
    - Positioned at the **bottom center**.
    - Contains a row (`.A-00425-nav-row`) of **State Buttons** (`Tenders`, `Awards`, `Workspace`). These control the action buttons displayed.
    - Below the state buttons, a **Title Button** (`.nav-button.primary`) displays "Contracts Pre-Award".

2. **Action Button Container (`.A-00425-button-container`):**
    - Positioned in the **center** of the viewport.
    - Contains **Modal Trigger Buttons** specific to the selected state (e.g., "New Tender", "Award Contract").
    - Button visibility is controlled by the `currentState` variable in the React component.

3. **Accordion Toggle Button (`#toggle-accordion`):**
    - Positioned at the **top right**. Toggles the accordion menu.

4. **Logout Button (`#logout-button`):**
    - Positioned at the **bottom left**.

5. **Accordion Menu (`.menu-container`):**
    - Appears near the **top right** when toggled. Contains dynamically loaded content via `AccordionComponent`.

### Modal Positioning

Modals (when implemented) will likely follow the standard pattern: centered overlay using `.modal-container` and `.modal-overlay` styles defined in common CSS. The specific container ID for this page is `#A-00425-modal-container`.

## Webpack Configuration

The Contracts Pre-Award page is now part of the main Single-Page Application (SPA) bundle and does not have its own dedicated webpack configuration, entry point, or HTML plugin. It is rendered by the main `client/src/index.js` entry point and routed via `react-router-dom` in `client/src/App.js`.

## Components

### ContractsPreAwardPage Component

The main page component (`00425-contracts-pre-award-page.js`) handles layout, state, and interactions:

- **State:** Manages `currentState` (tenders, awards, workspace), `isSettingsInitialized`, and `isButtonContainerVisible`.
- **Effects:** Initializes `settingsManager` on mount. Manages button visibility transitions.
- **Handlers:** `handleStateChange` updates the view, `handleModalClick` (placeholder for future modal integration).
- **Rendering:** Renders the background, navigation, action buttons (conditionally), accordion, and logout button.

## State Management

- Uses local React state (`useState`) for `currentState`, `isSettingsInitialized`, etc.
- Integrates with `settingsManager` for accordion configuration and visibility.
- Modal state management TBD (likely via React Context or local state depending on complexity).

## Authentication

- Relies on the application's global authentication mechanism (Supabase).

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

The Contracts Pre-Award page (00425) has been fully migrated to the Single-Page Application (SPA) architecture. All previous migration notes are now complete.

## Future Improvements

1. Implement specific modals for "New Tender", "View Tenders", "Award Contract", "View Awards".
2. Integrate modal management system (Context or similar).
3. Refine UI/UX based on detailed requirements.
4. Add data fetching and submission logic.
5. Implement error handling for API calls.
6. Add unit and integration tests.
