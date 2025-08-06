/**
 * UI Settings Page Entry Point
 * 
 * Note: This project uses webpack aliases for imports.
 * Common aliases:
 * @modules - Points to src/modules
 * @common - Points to src/common
 * @components - Points to src/components
 * @pages - Points to src/pages
 */

// This file is no longer a separate entry point in the single-page application structure.
// Its content and initialization logic have been moved or will be handled by the main App component and individual page components.

// Keep necessary imports if they are still used elsewhere or will be moved to components.
import { UISettingsPage } from './components/00165-UISettingsPage.js'; // Keep if used in App component for routing

// Keep style imports if they are specific to this page and not covered by global styles.
import 'bootstrap/dist/css/bootstrap.min.css'; // Keep if Bootstrap is used specifically on this page
import '../../common/css/components/00200-all-components.css'; // Page-specific styles

// Keep i18n configuration import if i18n is used in the page component.
import { initializeI18n } from '@common/js/config/00200-i18n-config.js'; // Keep if used in the page component

// Remove React rendering and page-specific initialization logic.
// The main App component will handle rendering and routing.

// Any remaining code here should be reviewed to see if it's still necessary in the SPA context.
