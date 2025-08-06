<<<<<<< HEAD
// 00871-process-engineering index file
import ProcessEngineeringPage from './components/00871-process-engineering-page.js';

// Export the component
export default ProcessEngineeringPage;
=======
/**
 * Process Engineering Page Entry Point (Post-Migration)
 */

console.log("[0871-index.js] Entry point script started execution.");

// This file is no longer a separate entry point in the single-page application structure.
// Its content and initialization logic have been moved or will be handled by the main App component and individual page components.

// Keep necessary imports if they are still used elsewhere or will be moved to components.
export { default as ProcessEngineeringPage } from './components/00871-process-engineering-page.js'; // Export for App component routing

// Keep style imports if they are specific to this page and not covered by global styles.
import '@common-css/components/00200-all-accordion.css';
import '@common-css/base/00200-all-base.css';
import '@common-css/components/00200-all-modal-styles.css';
import '@common-css/components/00200-all-button-styles.css';
import '@common-css/pages/00871-process-engineering/00871-pages-style.css'; // Page-specific styles

// Remove React rendering and page-specific initialization logic.
// The main App component will handle rendering and routing.

// Any remaining code here should be reviewed to see if it's still necessary in the SPA context.
>>>>>>> contrib-chadferg-epcm-00102-administration-general
