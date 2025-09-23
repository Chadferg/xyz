/**
 * Tender Management Page Entry Point
 * Main entry point for the Tender Management page component
 */

console.log("[01900-tender-management-index.js] Entry point script started execution.");

// Import the main Tender Management page component
import TenderManagementPage from "./components/01900-tender-management-page.js";

// Import page-specific CSS
import "./css/01900-tender-management.css";
import "../../../common/css/pages/01900-procurement/01900-pages-style.css";

// Export the main component for use in App.js routing
export default TenderManagementPage;

// Optional: Export additional components if needed
// export { TenderManagementPage } from "./components/01900-tender-management-page.js";

// Note: This file serves as the entry point for the Tender Management page
// It imports the main component and all necessary styles
// The component is then imported and used in the main App.js routing

console.log("[01900-tender-management-index.js] Entry point script completed.");
