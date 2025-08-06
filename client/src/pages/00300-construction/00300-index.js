/**
 * Construction Page Entry Point
 */

console.log("[0300-index.js] Entry point script started execution."); // Updated log

// This file is no longer a separate entry point in the single-page application structure.
// Its content and initialization logic have been moved or will be handled by the main App component and individual page components.

import React from 'react';
import { createRoot } from 'react-dom/client';
import ConstructionPage from './components/00300-construction-page.js'; // Keep if used in App component for routing
import { ModalProvider } from '@components/modal/context/00170-ModalProvider.js'; // Keep if ModalProvider is used at a higher level

// Keep style imports if they are specific to this page and not covered by global styles.
import '@common-css/components/00200-all-accordion.css';
import '@common-css/base/00200-all-base.css';
import '@common-css/components/00200-all-modal-styles.css';
import '@common-css/components/00200-all-button-styles.css';
import '@common-css/pages/00300-construction/00300-pages-style.css'; // Page-specific styles

// React rendering logic
const rootElement = document.getElementById('root');
if (rootElement) {
  const root = createRoot(rootElement);
  root.render(
    <React.StrictMode>
      <ModalProvider>
        <ConstructionPage />
      </ModalProvider>
    </React.StrictMode>
  );
} else {
  console.error("Failed to find the root element to mount the React app.");
}
