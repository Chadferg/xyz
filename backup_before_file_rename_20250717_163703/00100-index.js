/**
 * Home Page Index
 * 
 * Note: This project uses webpack aliases for imports.
 * Common aliases:
 * @modules - Points to src/modules
 * @common - Points to src/common
 * @components - Points to src/components
 * @pages - Points to src/pages
 * @chatbot - Points to src/modules/chat
 * @assets - Points to src/common/assets
 */

// This file is no longer a separate entry point in the single-page application structure.
// Its content and initialization logic have been moved or will be handled by the main App component and individual page components.

// Keep necessary imports if they are still used elsewhere or will be moved to components.
import { getSupabase } from '@common/js/auth/00175-supabase-client.js'; // Keep if used in HomePage or other components

// Keep style imports if they are specific to the home page and not covered by global styles.
// Consider moving page-specific styles to the HomePage component's CSS file.
import "@common-css/lib/00200-bootstrap.min.css";
import "@common-css/base/00200-all-base.css";
import "@common-css/components/00200-all-components.css";
import "@common-css/components/00200-all-button-styles.css";
import "@common-css/components/00200-all-modal-styles.css";
import "@common-css/themes/00200-ui-display-settings.css";
import "@common-css/components/00200-all-accordion.css";
import "@common-css/components/00200-all-style.css";
import "@common-css/pages/00200-all-pages-style.css";
import "@common-css/animations/00200-loading-animation.css";
import "@common-css/components/00200-chatbot.css";
import "../../common/css/pages/00100-home/00100-pages-style.css"; // Page-specific CSS

// Keep utility imports if they are used in HomePage or other components.
import {
  log,
  getElement,
  isLocalEnvironment,
  showLoading,
} from "@common/js/other/00200-all-common.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";


// Remove React rendering and page-specific initialization logic.
// The main App component will handle rendering and routing.

// IIFE for global error handling (Optional but good practice) - Keep if desired for global error handling
(function () {
  console.log(
    "%c[DEBUG] 0100-index.js loaded (as part of SPA bundle)...", // Updated log message
    "color: blue; font-weight: bold"
  );
  window.onerror = function (msg, url, line) {
    console.error(
      "%c[DEBUG] Global error:",
      "color: red; font-weight: bold",
      msg,
      url,
      line
    );
    return false;
  };
})();

// Remove the initializeReactApp function and its invocation.
// The main App component handles the application initialization.

// Remove the ErrorBoundary component if it's not used elsewhere or move it to a shared location if needed.
// Assuming ErrorBoundary might be useful, keeping it commented out for now.
/*
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    log("❌ [React Error Boundary] Caught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <h2>Something went wrong</h2>
          <p>Please refresh the page and try again</p>
        </div>
      );
    }

    return this.props.children;
  }
}
*/

// Remove the export of initializeHomePage if it exists and is no longer used.
// Assuming it was removed in a previous step based on comments.

// Any remaining code here should be reviewed to see if it's still necessary in the SPA context.
// For now, keeping imports and the global error handling IIFE.
